# Prepago Instagram

Publish approved single photos and carousels to **@prepago.ma** with the Meta Graph API.
No scheduling subscription, app server, extra Python packages or student credentials.
This repo and the images, captions, logs and schedules in it are **public**.
Use only material cleared for public release. Never put tokens in files, chat or issue comments.

## Connect once

1. Use a professional Instagram account (Creator or Business). In [Meta for Developers](https://developers.facebook.com/apps/), choose or create the Prepago app and add the Instagram content management use case. Connect **@prepago.ma** under the app's Instagram API setup. Authorize only the required publishing permissions for that account. Use the numeric Instagram professional account ID, not a Facebook Page ID or the app ID.
2. Use one row below. The default is Unified Login. For the Facebook Login option the Page must be linked to Instagram. For an existing Instagram Login app, the publisher discovers the numeric ID with /me.

| Login | IG_LOGIN variable | Required access | Token |
| --- | --- | --- | --- |
| Unified | unified (default) | instagram_basic, instagram_content_publish | Business Integration System User |
| Facebook | facebook | instagram_basic, instagram_content_publish, pages_read_engagement | Page |
| Instagram | instagram | instagram_business_basic, instagram_business_content_publish | Instagram User |

3. Under [Actions secrets](https://github.com/rayancodexo/prepago/settings/secrets/actions/new) create **IG_ACCESS_TOKEN**. Choose a long-lived token if available. Store it only as a secret. Rotate it before expiry or after revocation. This workflow does not renew tokens.
4. Under [Actions variables](https://github.com/rayancodexo/prepago/settings/variables/actions) add **IG_USER_ID** and, for a non-default login, **IG_LOGIN**. Leave IG_AUTOPUBLISH unset for now. The account name in publish.py is pinned to the Instagram link on Prepago's website.
5. Open [Prepago Instagram](https://github.com/rayancodexo/prepago/actions/workflows/instagram.yml) → Run workflow → main → **check**. It verifies the account and live image bytes without posting. Actual publish permission is exercised only by a real post.
6. **To go live**, set the Actions variable **IG_AUTOPUBLISH** to **true**. At the next scheduled run the yellow [cover](https://www.prepago.site/instagram/anglais-cnc-01/01.jpg) and [index](https://www.prepago.site/instagram/anglais-cnc-01/02.jpg) will publish together in that order. Alternatively run **publish** for just the next due item now. Manual publish works even when scheduling is off. If you already posted this carousel elsewhere, change its publish_at to draft first.

**Pause** by setting IG_AUTOPUBLISH to false. Cancel any already running publisher separately. Validate is the default manual mode. Push events only run offline tests, never publish.

## Schedule more

1. Choose a fresh lowercase ID, for example `cnc-maths-01`. Add the JPEGs to `dist/instagram/cnc-maths-01/` on main. Wait for the site deployment. Files must be publicly readable, RGB JPEG, up to 8 MB each, matching dimensions. Use 1080 × 1350 for portrait slides.
2. Append an object in [queue.json](https://github.com/rayancodexo/prepago/edit/main/instagram/queue.json) inside the array, separated by a comma. Image order is swipe order. Use one to ten images. Keep captions within 2,200 characters.

```json
{
  "id": "cnc-maths-01",
  "publish_at": "2027-01-15T19:00:00+01:00",
  "images": ["01.jpg", "02.jpg"],
  "caption": "Les nouvelles fiches de maths sont en ligne sur prepago.site."
}
```

3. Use **draft** to hold an entry, **on_enable** for the next publish run, or an ISO date with timezone. Check the local UTC offset for Morocco on that date. A timestamp authorizes publication at or after that time. Only accept reviewed changes to the queue, assets, publisher and workflows. Restrict repository write access to trusted maintainers.
4. The runner checks at minutes 13 and 43 UTC each hour and posts at most one due entry per run. GitHub can delay runs or disable a schedule after 60 days of repository inactivity. Re-enable in Actions as needed. Free standard runners depend on keeping the repo public. Meta's publishing limits still apply.

## Recovery

- The Actions log reports the post ID. The workflow needs permission to create tags under `instagram/`. It checks the deployed bytes and the current main revision, then creates `instagram/reserved/<id>` immediately before the single publish call. Confirmed posts also get `instagram/published/<id>`. Keep both tags and never reuse an ID.
- If a run stops after reservation, it **will not retry** that post. Check Instagram and the container status first. If the post is live, remove its entry from the queue. Only if definitely unpublished, remove the reservation tag manually before retrying. Until resolved, this item holds up later due posts. Set it to draft to unblock the queue.
- Before reservation, a failed run can safely be retried. Check the Pages deployment, tag permissions, token expiry and publishing scopes. No access token should ever appear in a screenshot of an error.
- To run offline from the repository root with Python 3.11+, use `python3 -m unittest discover -s instagram` and `python3 instagram/publish.py validate`.

[Meta publishing guide](https://developers.facebook.com/docs/instagram-platform/content-publishing/) · [GitHub scheduled events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
