/** @jest-environment jsdom */

import {
  type PhaseConfigImportLabels,
  PhaseConfigImportModal
} from '../src/phase/PhaseConfigImportModal'

const labels: PhaseConfigImportLabels = {
  title: 'Import process configuration',
  close: 'Close',
  skillPrompt: 'Select a skill',
  skillLoading: 'Loading skills',
  skillEmpty: 'No skills',
  skillFailed: 'Failed to load skills',
  dropTitle: 'Drop files',
  dropHint: 'All file formats',
  browse: 'Choose files',
  fileCount: '{count} selected',
  cancel: 'Cancel',
  confirm: 'Confirm',
  uploading: 'Uploading',
  complete: 'Complete',
  uploadFailed: 'Upload failed'
}

const loadSkills = async () => [
  { displayName: 'First skill', skillName: 'first' },
  { displayName: 'Excel import', skillName: 'parse-config' }
]

const selectSkill = async (modal: PhaseConfigImportModal) => {
  await Promise.resolve()
  const select = modal.element.querySelector('select')!
  select.value = 'parse-config'
  select.dispatchEvent(new Event('change'))
}

const selectFile = (modal: PhaseConfigImportModal) => {
  const input = modal.element.querySelector<HTMLInputElement>('input[type="file"]')
  Object.defineProperty(input, 'files', {
    configurable: true,
    value: [new File(['config'], 'process.xlsx')]
  })
  input?.dispatchEvent(new Event('change'))
}

describe('PhaseConfigImportModal', () => {
  afterEach(() => {
    document.body.replaceChildren()
    document.body.classList.remove('phase-config-import-modal-open')
  })

  it('shows display names and submits the selected skill name with the files', async () => {
    const modal = new PhaseConfigImportModal(loadSkills)
    const submit = jest.fn(async () => undefined)
    const result = modal.open(labels, submit)
    selectFile(modal)

    const confirm = modal.element.querySelector<HTMLButtonElement>(
      '.phase-config-import-confirm'
    )!
    expect(confirm.disabled).toBe(true)
    await selectSkill(modal)
    expect(Array.from(modal.element.querySelectorAll('option'), item => item.textContent))
      .toEqual([labels.skillPrompt, 'First skill', 'Excel import'])
    confirm.click()

    await expect(result).resolves.toEqual([
      expect.objectContaining({ name: 'process.xlsx' })
    ])
    expect(submit).toHaveBeenCalledTimes(1)
    expect(submit).toHaveBeenCalledWith(expect.any(Array), 'parse-config')
    expect(modal.element.hidden).toBe(true)
  })

  it('marks a missing skill invalid without duplicating the placeholder', async () => {
    const modal = new PhaseConfigImportModal(loadSkills)
    const submit = jest.fn()
    void modal.open(labels, submit)
    selectFile(modal)
    await Promise.resolve()
    await Promise.resolve()
    const skill = modal.element.querySelector('select')!
    expect(skill.getAttribute('aria-invalid')).toBe('true')
    expect(modal.element.textContent?.split(labels.skillPrompt)).toHaveLength(2)
    const confirm = modal.element.querySelector<HTMLButtonElement>('.phase-config-import-confirm')!
    confirm.click()
    expect(submit).not.toHaveBeenCalled()
    await selectSkill(modal)
    expect(skill.getAttribute('aria-invalid')).toBe('false')
    expect(confirm.disabled).toBe(false)
  })

  it('blocks uploads when skills are unavailable and reloads on reopen', async () => {
    const modal = new PhaseConfigImportModal(
      jest.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce([])
    )
    for (const message of [labels.skillFailed, labels.skillEmpty]) {
      void modal.open(labels, jest.fn())
      await Promise.resolve()
      selectFile(modal)
      expect(modal.element.querySelector('select')?.textContent).toBe(message)
      expect(modal.element.querySelector<HTMLButtonElement>('.phase-config-import-confirm')?.disabled).toBe(true)
    }
  })

  it.each(['choose', 'drop'])('accepts mixed file formats via %s', async method => {
    const modal = new PhaseConfigImportModal(loadSkills)
    const submit = jest.fn(async () => undefined)
    const result = modal.open(labels, submit)
    await selectSkill(modal)
    const files = ['notes.txt', 'config.json', 'README', 'data.xlsx'].map(name => new File([name], name))
    const input = modal.element.querySelector('input')!
    expect(input.hasAttribute('accept')).toBe(false)
    if (method === 'choose') {
      Object.defineProperty(input, 'files', { value: files })
      input.dispatchEvent(new Event('change'))
    } else {
      const drop = new Event('drop')
      Object.defineProperty(drop, 'dataTransfer', { value: { files } })
      modal.element.querySelector('.phase-config-import-dropzone')!.dispatchEvent(drop)
    }
    modal.element.querySelector<HTMLButtonElement>('.phase-config-import-confirm')!.click()
    await expect(result).resolves.toEqual(files)
    expect(submit).toHaveBeenCalledWith(files, 'parse-config')
  })

  it.each([
    ['choose', '\u5de5\u827a\u914d\u7f6e.xlsx'],
    ['choose', '\u9636\u6bb5\u914d\u7f6e.xls'],
    ['choose', 'Phase \u914d\u7f6e\uff08\u6e05\u6d17\uff09.XLSX'],
    ['drop', '\u5de5\u827a\u914d\u7f6e.xlsx'],
    ['drop', '\u9636\u6bb5\u914d\u7f6e.xls'],
    ['drop', 'Phase \u914d\u7f6e\uff08\u6e05\u6d17\uff09.XLSX']
  ])('preserves a Chinese filename on %s: %s', async (method, name) => {
    const modal = new PhaseConfigImportModal(loadSkills)
    const submit = jest.fn(async () => undefined)
    const result = modal.open(labels, submit)
    await selectSkill(modal)
    const file = new File(['config'], name)

    if (method === 'choose') {
      const input = modal.element.querySelector<HTMLInputElement>(
        'input[type="file"]'
      )
      Object.defineProperty(input, 'files', { value: [file] })
      input?.dispatchEvent(new Event('change'))
    } else {
      const drop = new Event('drop', { cancelable: true })
      Object.defineProperty(drop, 'dataTransfer', { value: { files: [file] } })
      modal.element
        .querySelector('.phase-config-import-dropzone')
        ?.dispatchEvent(drop)
    }

    expect(
      modal.element.querySelector('.phase-config-import-selection li span')
        ?.textContent
    ).toBe(name)
    expect(
      modal.element.querySelector<HTMLElement>(
        '.phase-config-import-validation'
      )?.hidden
    ).toBe(true)
    const confirm = modal.element.querySelector<HTMLButtonElement>(
      '.phase-config-import-confirm'
    )
    expect(confirm?.disabled).toBe(false)
    confirm?.click()

    const selected = await result
    expect(selected).toEqual([file])
    expect(selected?.[0]).toBe(file)
    expect(submit).toHaveBeenCalledWith([file], 'parse-config')
  })

  it('stays open and allows retrying after submission fails', async () => {
    const modal = new PhaseConfigImportModal(loadSkills)
    const submit = jest.fn(async () => {
      throw new Error('Request failed')
    })
    void modal.open(labels, submit)
    await selectSkill(modal)
    selectFile(modal)

    const confirm = modal.element.querySelector<HTMLButtonElement>(
      '.phase-config-import-confirm'
    )
    confirm?.click()
    await Promise.resolve()
    await Promise.resolve()

    expect(submit).toHaveBeenCalledTimes(1)
    expect(modal.element.hidden).toBe(false)
    expect(confirm?.disabled).toBe(false)
    expect(modal.element.textContent).toContain('Upload failed')
    expect(modal.element.textContent).toContain('Request failed')
    expect(modal.element.querySelector<HTMLButtonElement>(
      '.phase-config-import-cancel'
    )?.disabled).toBe(false)
  })

  it('keeps the dialog busy until import and workspace refresh both finish', async () => {
    const modal = new PhaseConfigImportModal(loadSkills)
    let finish!: () => void
    const submit = jest.fn(() => new Promise<void>(resolve => { finish = resolve }))
    const result = modal.open(labels, submit)
    await selectSkill(modal)
    selectFile(modal)
    const confirm = modal.element.querySelector<HTMLButtonElement>(
      '.phase-config-import-confirm'
    )!
    confirm.click()

    expect(modal.element.hidden).toBe(false)
    expect(confirm.disabled).toBe(true)
    expect(modal.element.querySelector('[role="progressbar"]')
      ?.getAttribute('aria-valuenow')).toBe('0')
    for (const selector of ['.phase-config-import-close', '.phase-config-import-cancel']) {
      const button = modal.element.querySelector<HTMLButtonElement>(selector)!
      expect(button.disabled).toBe(true)
      button.click()
    }
    modal.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    modal.element.dispatchEvent(new Event('pointerdown'))
    confirm.dispatchEvent(new Event('click'))
    expect(modal.element.hidden).toBe(false)
    expect(submit).toHaveBeenCalledTimes(1)

    finish()
    await expect(result).resolves.toEqual([
      expect.objectContaining({ name: 'process.xlsx' })
    ])
    expect(modal.element.hidden).toBe(true)
  })
})