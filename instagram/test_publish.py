import os
import unittest
from datetime import datetime, timezone
from unittest.mock import Mock, call, patch

import publish as p

NOW = datetime(2026, 12, 25, tzinfo=timezone.utc)


class Ledger:
    def __init__(self):
        self.keys = set()

    def exists(self, key):
        return key in self.keys

    def reserve(self, key):
        self.mark('reserved/' + key)

    def mark(self, key):
        if self.exists(key):
            raise RuntimeError('Conflict')
        self.keys.add(key)


class Tests(unittest.TestCase):
    def setUp(self):
        self.sample = dict(id='anglais-cnc-01', publish_at='on_enable',
                           caption='Une méthode', images=['01.jpg', '02.jpg'])
        self.db = Ledger()
        self.env = patch.dict(os.environ, {'IG_ACCESS_TOKEN':'mock', 'IG_USER_ID':'123', 'IG_LOGIN':'unified'})
        self.env.start()
        self.addCleanup(self.env.stop)
        self.ig = p.Instagram()
        self.ig.api = Mock()
        self.profile = dict(id='123', username='prepago.ma')

    def test_validation(self):
        for change in [dict(id='../x'), dict(images=['../x.jpg']), dict(images=[]),
                       dict(caption=''), dict(publish_at='2026-12-25T01:00:00'), dict(caption='x'*2201)]:
            with self.assertRaises(ValueError):
                p.queue([self.sample | change])
        with self.assertRaises(ValueError):
            p.queue([self.sample]*2)
        with self.assertRaises(ValueError):
            p.jpeg_size(b'not a jpeg')

    def test_schedule(self):
        for date in ['draft', '2026-12-25T01:05:00+01:00']:
            p.process(p.queue([self.sample | dict(publish_at=date)]), NOW, self.db, self.ig)
        self.ig.api.assert_not_called()
        due = p.queue([self.sample | dict(publish_at='2026-12-25T00:55:00+01:00')])
        self.assertLess(due[0][0], NOW)

    def test_carousel_and_rerun(self):
        ready = {'status_code':'FINISHED'}
        self.ig.api.side_effect = [self.profile, {'id':'1'}, {'id':'2'}, ready, ready,
                                   {'id':'3'}, ready, {'id':'4'}]
        posts = p.queue([self.sample])
        with patch('publish.request', side_effect=lambda url: (p.ROOT/'dist'/'instagram'/url[len(p.SITE):]).read_bytes()):
            self.assertEqual(p.process(posts, NOW, self.db, self.ig), '4')
            self.assertIsNone(p.process(posts, NOW, self.db, self.ig))
        calls = self.ig.api.call_args_list
        self.assertEqual(calls[1].args[1]['image_url'], p.SITE+'anglais-cnc-01/01.jpg')
        self.assertEqual(calls[2].args[1]['image_url'], p.SITE+'anglais-cnc-01/02.jpg')
        self.assertEqual(calls[5].args[1]['children'], '1,2')
        self.assertEqual(calls[7], call('123/media_publish', {'creation_id':'3'}))
        self.assertEqual(len(calls), 8)

    def test_wrong_account(self):
        self.ig.api.return_value = self.profile | dict(username='another')
        with self.assertRaisesRegex(ValueError,'Wrong account'):
            p.process(p.queue([self.sample]), NOW, self.db, self.ig)
        self.assertFalse(self.db.keys)

    def test_instagram_login(self):
        os.environ['IG_LOGIN'] = 'instagram'
        ig = p.Instagram()
        with patch('publish.request', return_value=dict(user_id='123',username='prepago.ma')) as req:
            ig.verify()
            self.assertTrue(req.call_args.args[0].startswith('https://graph.instagram.com/'))
            self.assertEqual(ig.uid, '123')

    @patch('publish.time.sleep')
    def test_single_waits(self, sleep):
        self.ig.uid = '123'
        self.ig.api.side_effect = [{'id':'1'}, {'status_code':'IN_PROGRESS'}, {'status_code':'FINISHED'}]
        self.assertEqual(self.ig.prepare(['url'],'hello'), '1')
        sleep.assert_called_once()
        self.assertEqual(self.ig.api.call_args_list[0],call('123/media',dict(image_url='url',caption='hello')))

    def test_failed_container(self):
        self.ig.api.side_effect = [self.profile, {'id':'1'}, {'status_code':'ERROR'}]
        with self.assertRaises(ValueError):
            p.process(p.queue([self.sample]), NOW, self.db, self.ig, lambda _: ['url'])
        self.assertFalse(self.db.keys)

    def test_lost_response(self):
        ig = Mock()
        ig.publish.side_effect = TimeoutError()
        posts = p.queue([self.sample])
        with self.assertRaises(TimeoutError):
            p.process(posts, NOW, self.db, ig, lambda _: ['url'])
        with self.assertRaisesRegex(ValueError,'uncertain'):
            p.process(posts, NOW, self.db, ig)
        ig.publish.assert_called_once()

    def test_publish_blocked_when_old_revision(self):
        env = dict(GITHUB_SHA='abc', GH_TOKEN='mock', GITHUB_REPOSITORY=p.REPO, GITHUB_REF='refs/heads/main')
        with patch.dict(os.environ, env), patch('publish.request',return_value={'object':{'sha':'def'}}) as req:
            with self.assertRaisesRegex(ValueError,'Main changed'):
                p.Ledger().reserve('english')
            req.assert_called_once()

    def test_check_never_writes(self):
        with patch('publish.media'), patch('publish.request',return_value=self.profile) as req:
            p.main('check')
            self.assertEqual(req.call_count, 1)
            self.assertIsNone(req.call_args.args[2])
