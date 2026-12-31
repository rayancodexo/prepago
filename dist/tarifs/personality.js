(() => {
  const storageKey = 'prepago.volt.preview.style'
  const options = document.querySelector('#volt .options')
  const styles = [...options.querySelectorAll('button')]
  const selectedStyle = () => options.querySelector('[aria-pressed="true"]').textContent.trim()
  let savedStyle = null

  const preference = document.createElement('div')
  preference.className = 'volt-preference'
  const save = document.createElement('button')
  save.type = 'button'
  const status = document.createElement('span')
  status.setAttribute('role', 'status')
  preference.append(save, status)
  document.querySelector('#volt .chatline').after(preference)

  function displayPreference() {
    const current = selectedStyle()
    const saved = savedStyle === current
    save.disabled = saved
    save.textContent = saved ? '✓ ' + current + ' enregistré' : 'Garder le style ' + current
    status.textContent = saved
      ? 'Ce style sera utilisé dans l’aperçu sur cet appareil.'
      : 'Pour l’aperçu sur cet appareil uniquement.'
  }

  save.addEventListener('click', () => {
    const current = selectedStyle()
    try {
      localStorage.setItem(storageKey, current)
    } catch {
      status.textContent = 'Ce navigateur bloque l’enregistrement. Tu peux toujours essayer les quatre styles.'
      return
    }
    savedStyle = current
    displayPreference()
  })

  try {
    savedStyle = localStorage.getItem(storageKey)
  } catch {
    // The preview also works with local storage disabled.
  }
  styles.find(button => button.textContent.trim() === savedStyle)?.click()
  options.addEventListener('click', displayPreference)
  displayPreference()
})()
