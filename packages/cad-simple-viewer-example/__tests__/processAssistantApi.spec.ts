import { ProcessAssistantClient } from '../src/api/processAssistantClient'
import {
  ProcessAssistantFlowPathApi,
  ProcessAssistantMatrixApi
} from '../src/api/processAssistantExportApi'
import { ProcessAssistantFileApi } from '../src/api/processAssistantFileApi'
import { ProcessAssistantGeneralApi } from '../src/api/processAssistantGeneralApi'
import { ProcessAssistantOperationApi } from '../src/api/processAssistantOperationApi'
import { ProcessAssistantPhaseApi } from '../src/api/processAssistantPhaseApi'
import { ProcessAssistantProcedureApi } from '../src/api/processAssistantProcedureApi'
import { ProcessAssistantProjectApi } from '../src/api/processAssistantProjectApi'

const createClient = (fetchMock: jest.MockedFunction<typeof fetch>) =>
  new ProcessAssistantClient({
    baseUrl: 'http://api.example.test/',
    fetch: fetchMock
  })

describe('ProcessAssistantClient', () => {
  it('bypasses cached workspace data on repeated GET requests', async () => {
    const fetchMock = jest.fn()
      .mockResolvedValueOnce(new Response('[{"id":1,"name":"Old Phase"}]', {
        headers: { 'Content-Type': 'application/json' }
      }))
      .mockResolvedValueOnce(new Response('[{"id":2,"name":"Imported Phase"}]', {
        headers: { 'Content-Type': 'application/json' }
      })) as jest.MockedFunction<typeof fetch>
    const client = createClient(fetchMock)

    await expect(client.request('GET', '/api/v1/Phase?operationId=10'))
      .resolves.toEqual([{ id: 1, name: 'Old Phase' }])
    await expect(client.request('GET', '/api/v1/Phase?operationId=10'))
      .resolves.toEqual([{ id: 2, name: 'Imported Phase' }])
    for (const [, options] of fetchMock.mock.calls) {
      expect(options).toMatchObject({ method: 'GET', cache: 'no-store' })
    }
  })

  it('sends requests directly to the configured target server', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      new Response('[]', { headers: { 'Content-Type': 'application/json' } })
    ) as jest.MockedFunction<typeof fetch>
    const client = new ProcessAssistantClient({
      baseUrl: 'http://192.168.1.100:5153',
      fetch: fetchMock
    })

    await client.request('GET', '/api/v1/File')

    expect(fetchMock).toHaveBeenCalledWith(
      'http://192.168.1.100:5153/api/v1/File',
      expect.objectContaining({ method: 'GET' })
    )
  })

  it('serializes JSON and parses a JSON response', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 3 }), {
        headers: { 'Content-Type': 'application/json' }
      })
    ) as jest.MockedFunction<typeof fetch>
    const client = createClient(fetchMock)

    await expect(
      client.request<{ id: number }>('POST', '/api/items', {
        body: { name: 'CIP' }
      })
    ).resolves.toEqual({ id: 3 })
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.example.test/api/items',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ name: 'CIP' })
      })
    )
    const headers = fetchMock.mock.calls[0][1]?.headers as Headers
    expect(headers.get('Content-Type')).toBe('application/json')
  })

  it('handles empty success responses', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      new Response(null, { status: 204 })
    ) as jest.MockedFunction<typeof fetch>

    await expect(
      createClient(fetchMock).request<void>('DELETE', '/api/items/1')
    ).resolves.toBeUndefined()
  })

  it('converts non-success responses into a typed error', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'missing' }), {
        status: 404,
        statusText: 'Not Found',
        headers: { 'Content-Type': 'application/json' }
      })
    ) as jest.MockedFunction<typeof fetch>

    const promise = createClient(fetchMock).request('GET', '/api/items/9')
    await expect(promise).rejects.toMatchObject({
      name: 'ProcessAssistantApiError',
      status: 404,
      responseBody: { message: 'missing' }
    })
  })

  it('returns file responses as Blob data', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      new Response('drawing-content')
    ) as jest.MockedFunction<typeof fetch>

    const blob = await createClient(fetchMock).requestBlob(
      'GET',
      '/api/files/drawing.dwg'
    )
    await expect(blob.text()).resolves.toBe('drawing-content')
  })

  it('preserves a UTF-8 filename from file responses', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      new Response('matrix-content', {
        headers: {
          'Content-Disposition':
            'attachment; filename*=UTF-8\'\'CIP%20Valve%20Matrix.xlsx'
        }
      })
    ) as jest.MockedFunction<typeof fetch>

    const file = await createClient(fetchMock).requestFile(
      'GET',
      '/api/v1/valve-matrices/7/download'
    )

    expect(file.fileName).toBe('CIP Valve Matrix.xlsx')
    await expect(file.blob.text()).resolves.toBe('matrix-content')
  })
})

describe('general skill completion', () => {
  const request = {
    files: [],
    projectId: 10,
    name: 'Phase import',
    skillName: 'procedure-configuration'
  }
  const json = (value: unknown) => new Response(JSON.stringify(value), {
    headers: { 'Content-Type': 'application/json' }
  })
  const submitted = () => json({ success: true, result: 'import-task' })
  const task = (status: number, result: unknown = null) => ({
    id: 'import-task', status, result
  })

  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('refreshes an initially empty workspace only after the matching import succeeds', async () => {
    const fetchMock = jest.fn()
      .mockResolvedValueOnce(submitted())
      .mockResolvedValueOnce(json([{
        id: 'another-task', status: 2, result: { success: true }
      }]))
      .mockResolvedValueOnce(json([task(0)]))
      .mockResolvedValueOnce(json([task(1)]))
      .mockResolvedValueOnce(json([task(2, { success: true })])) as jest.MockedFunction<typeof fetch>
    const refreshWorkspace = jest.fn()
    const complete = new ProcessAssistantGeneralApi(createClient(fetchMock))
      .runAndWait(request).then(refreshWorkspace)

    await jest.advanceTimersByTimeAsync(2000)
    expect(fetchMock).toHaveBeenCalledTimes(4)
    expect(refreshWorkspace).not.toHaveBeenCalled()

    await jest.advanceTimersByTimeAsync(1000)
    await complete
    expect(refreshWorkspace).toHaveBeenCalledTimes(1)
    for (const [url, options] of fetchMock.mock.calls.slice(1)) {
      expect(url).toBe('http://api.example.test/api/v1/PeriodicTask?id=import-task')
      expect(options).toMatchObject({ method: 'GET', cache: 'no-store' })
    }
    expect(jest.getTimerCount()).toBe(0)
  })

  it.each([
    [false, null, 'Import rejected'],
    [true, null, 'Skill submission did not return a task ID'],
    [true, '  ', 'Skill submission did not return a task ID']
  ])('rejects unsuccessful or missing task submissions (%s, %s)', async (success, result, message) => {
    const fetchMock = jest.fn().mockResolvedValueOnce(json({
      success, result, message: success ? null : message
    })) as jest.MockedFunction<typeof fetch>

    await expect(new ProcessAssistantGeneralApi(createClient(fetchMock))
      .runAndWait(request)).rejects.toThrow(message)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it.each([
    [2, { success: false, message: 'Workbook is invalid' }, 'Workbook is invalid'],
    [2, { success: false }, 'Skill execution failed'],
    [2, null, 'Skill execution failed'],
    [3, null, 'Skill task failed'],
    [4, null, 'Skill task was canceled'],
    [99, null, 'Skill task returned an invalid status']
  ])('rejects failed or invalid task results (%s, %j)', async (status, result, message) => {
    const fetchMock = jest.fn()
      .mockResolvedValueOnce(submitted())
      .mockResolvedValueOnce(json([task(status, result)])) as jest.MockedFunction<typeof fetch>
    const refreshWorkspace = jest.fn()

    await expect(new ProcessAssistantGeneralApi(createClient(fetchMock))
      .runAndWait(request).then(refreshWorkspace)).rejects.toThrow(message)
    expect(refreshWorkspace).not.toHaveBeenCalled()
    expect(jest.getTimerCount()).toBe(0)
  })

  it.each([[], [task(0)], [task(1)]])('times out while tasks remain unavailable or unfinished: %j', async (...tasks) => {
    const fetchMock = jest.fn()
      .mockResolvedValueOnce(submitted())
      .mockImplementation(async () => json(tasks)) as jest.MockedFunction<typeof fetch>
    const refreshWorkspace = jest.fn()
    const complete = expect(new ProcessAssistantGeneralApi(createClient(fetchMock))
      .runAndWait(request).then(refreshWorkspace))
      .rejects.toThrow('Timed out waiting for the skill task')

    await jest.advanceTimersByTimeAsync(119_999)
    expect(refreshWorkspace).not.toHaveBeenCalled()
    expect(jest.getTimerCount()).toBe(1)
    await jest.advanceTimersByTimeAsync(1)
    await complete
    expect(fetchMock).toHaveBeenCalledTimes(121)
    expect(jest.getTimerCount()).toBe(0)
  })

  it('propagates task status request failures instead of reporting success', async () => {
    const fetchMock = jest.fn()
      .mockResolvedValueOnce(submitted())
      .mockResolvedValueOnce(new Response('Unavailable', { status: 503 })) as jest.MockedFunction<typeof fetch>

    await expect(new ProcessAssistantGeneralApi(createClient(fetchMock))
      .runAndWait(request)).rejects.toMatchObject({ status: 503 })
    expect(jest.getTimerCount()).toBe(0)
  })

  it('stops polling and clears its timer when aborted', async () => {
    const fetchMock = jest.fn()
      .mockResolvedValueOnce(submitted())
      .mockResolvedValueOnce(json([task(1)])) as jest.MockedFunction<typeof fetch>
    const controller = new AbortController()
    const complete = expect(new ProcessAssistantGeneralApi(createClient(fetchMock))
      .runAndWait(request, controller.signal))
      .rejects.toMatchObject({ name: 'AbortError' })

    await jest.advanceTimersByTimeAsync(0)
    expect(jest.getTimerCount()).toBe(1)
    controller.abort()
    await complete
    expect(jest.getTimerCount()).toBe(0)
    await jest.advanceTimersByTimeAsync(1000)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('does not submit an already aborted import', async () => {
    const fetchMock = jest.fn() as jest.MockedFunction<typeof fetch>
    const controller = new AbortController()
    controller.abort()

    await expect(new ProcessAssistantGeneralApi(createClient(fetchMock))
      .runAndWait(request, controller.signal))
      .rejects.toMatchObject({ name: 'AbortError' })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('flow path PDF completion', () => {
  const json = (value: unknown) => new Response(JSON.stringify(value), {
    headers: { 'Content-Type': 'application/json' }
  })
  const completed = {
    fileSystemPath: 'D:\\TTT\\uploads\\tmpmakyui20261109_144308.zip',
    url: '/uploads/tmpmakyui20261109_144308.zip',
    name: 'SIP-report.pdf',
    status: 'Completed'
  }

  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('keeps polling Pending and Running beyond two minutes, then downloads the completed archive', async () => {
    let status = 'Pending'
    const fetchMock = jest.fn().mockImplementation((url: string) =>
      Promise.resolve(url.includes('/flow-path/result')
        ? json(status === 'Completed' ? completed : { status, url: null })
        : new Response('zip-content'))
    ) as jest.MockedFunction<typeof fetch>
    const api = new ProcessAssistantFlowPathApi(createClient(fetchMock))
    const controller = new AbortController()
    const ready = jest.fn()
    const resultPromise = api.waitForResult('pdf/task id', controller.signal).then(ready)

    await jest.advanceTimersByTimeAsync(124_000)
    expect(fetchMock).toHaveBeenCalledTimes(32)
    expect(ready).not.toHaveBeenCalled()
    expect(jest.getTimerCount()).toBe(1)

    status = 'Running'
    await jest.advanceTimersByTimeAsync(8000)
    expect(fetchMock).toHaveBeenCalledTimes(34)
    expect(ready).not.toHaveBeenCalled()

    status = 'Completed'
    await jest.advanceTimersByTimeAsync(4000)
    await resultPromise
    expect(ready).toHaveBeenCalledWith(completed)
    expect(jest.getTimerCount()).toBe(0)
    for (const [url, options] of fetchMock.mock.calls) {
      expect(url).toBe('http://api.example.test/api/v1/Skill/flow-path/result?id=pdf%2Ftask%20id')
      expect(options).toMatchObject({
        method: 'GET', cache: 'no-store', signal: controller.signal
      })
    }

    const file = await api.download(completed.url, controller.signal)
    await expect(file.blob.text()).resolves.toBe('zip-content')
    expect(fetchMock).toHaveBeenLastCalledWith(
      'http://api.example.test/uploads/tmpmakyui20261109_144308.zip',
      expect.objectContaining({ method: 'GET', signal: controller.signal })
    )
  })

  it.each(['Pending', 'Running'])('does not treat a URL as completion when status is %s', async status => {
    const fetchMock = jest.fn()
      .mockResolvedValueOnce(json({ ...completed, status }))
      .mockResolvedValueOnce(json(completed)) as jest.MockedFunction<typeof fetch>
    const ready = jest.fn()
    const resultPromise = new ProcessAssistantFlowPathApi(createClient(fetchMock))
      .waitForResult('task').then(ready)

    await jest.advanceTimersByTimeAsync(0)
    expect(ready).not.toHaveBeenCalled()
    await jest.advanceTimersByTimeAsync(4000)
    await resultPromise
    expect(ready).toHaveBeenCalledWith(completed)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(jest.getTimerCount()).toBe(0)
  })

  it('preserves URL-based completion for backends without a status', async () => {
    const legacy = { url: completed.url, name: completed.name }
    const fetchMock = jest.fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(json(legacy)) as jest.MockedFunction<typeof fetch>
    const result = new ProcessAssistantFlowPathApi(createClient(fetchMock))
      .waitForResult('task')

    await jest.advanceTimersByTimeAsync(4000)
    await expect(result).resolves.toEqual(legacy)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(jest.getTimerCount()).toBe(0)
  })

  it.each([
    [{ ...completed, status: 'Failed' }, 'Flow path PDF export task failed'],
    [{ status: 'Completed' }, 'Flow path PDF export completed without a download URL'],
    [{ status: 'Completed', url: '  ' }, 'Flow path PDF export completed without a download URL'],
    [{ ...completed, status: 'Unknown' }, 'Flow path PDF export task returned an invalid status: Unknown']
  ])('rejects terminal failures and invalid results (%j)', async (response, message) => {
    const fetchMock = jest.fn().mockResolvedValueOnce(json(response)) as jest.MockedFunction<typeof fetch>

    await expect(new ProcessAssistantFlowPathApi(createClient(fetchMock))
      .waitForResult('task')).rejects.toThrow(message)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(jest.getTimerCount()).toBe(0)
  })

  it('stops on backend cancellation even when a URL is present', async () => {
    const fetchMock = jest.fn().mockResolvedValueOnce(json({
      ...completed, status: 'Cancelled'
    })) as jest.MockedFunction<typeof fetch>

    await expect(new ProcessAssistantFlowPathApi(createClient(fetchMock))
      .waitForResult('task')).rejects.toMatchObject({ name: 'AbortError' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(jest.getTimerCount()).toBe(0)
  })

  it('propagates status request errors without continuing to poll', async () => {
    const fetchMock = jest.fn().mockResolvedValueOnce(
      new Response('Unavailable', { status: 503 })
    ) as jest.MockedFunction<typeof fetch>

    await expect(new ProcessAssistantFlowPathApi(createClient(fetchMock))
      .waitForResult('task')).rejects.toMatchObject({ status: 503 })
    expect(jest.getTimerCount()).toBe(0)
  })

  it('clears the polling timer when the frontend cancels', async () => {
    const fetchMock = jest.fn().mockImplementation(() =>
      Promise.resolve(json({ status: 'Running' }))
    ) as jest.MockedFunction<typeof fetch>
    const controller = new AbortController()
    const result = expect(new ProcessAssistantFlowPathApi(createClient(fetchMock))
      .waitForResult('task', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })

    await jest.advanceTimersByTimeAsync(0)
    expect(jest.getTimerCount()).toBe(1)
    controller.abort()
    await result
    expect(jest.getTimerCount()).toBe(0)
    await jest.advanceTimersByTimeAsync(4000)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not poll an already aborted wait', async () => {
    const fetchMock = jest.fn() as jest.MockedFunction<typeof fetch>
    const controller = new AbortController()
    controller.abort()

    await expect(new ProcessAssistantFlowPathApi(createClient(fetchMock))
      .waitForResult('task', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('does not schedule another poll if cancellation happens during a status request', async () => {
    const controller = new AbortController()
    const fetchMock = jest.fn().mockImplementation(() => {
      controller.abort()
      return Promise.resolve(json({ status: 'Running' }))
    }) as jest.MockedFunction<typeof fetch>

    await expect(new ProcessAssistantFlowPathApi(createClient(fetchMock))
      .waitForResult('task', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(jest.getTimerCount()).toBe(0)
  })
})

describe('ProcessAssistant endpoint services', () => {
  it.each(['text/plain', 'application/json'])('loads skills from a %s response', async contentType => {
    const skills = [{ skillName: 'parse-config', displayName: 'Excel import' }]
    const fetchMock = jest.fn().mockResolvedValue(
      new Response(JSON.stringify(skills), { headers: { 'Content-Type': contentType } })
    )
    const general = new ProcessAssistantGeneralApi(createClient(fetchMock))
    await expect(general.listSkills()).resolves.toEqual(skills)
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.example.test/api/v1/Skill/getlist',
      expect.objectContaining({ method: 'GET' })
    )
  })

  it('uploads general skill files as multipart form data', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      new Response(JSON.stringify({
        success: true,
        message: null,
        result: 'general-task-id'
      }), {
        headers: { 'Content-Type': 'application/json' }
      })
    ) as jest.MockedFunction<typeof fetch>
    const general = new ProcessAssistantGeneralApi(createClient(fetchMock))
    const files = [
      new File(['first'], 'process.xlsx'),
      new File(['second'], 'sequence.xls')
    ]

    await expect(general.run({
      files,
      projectId: 10,
      selection: { 1: { 2: [3] } },
      name: 'CIP import',
      skillName: 'parse-config',
      jsonArgs: JSON.stringify({ overwrite: true })
    })).resolves.toEqual({
      success: true,
      message: null,
      result: 'general-task-id'
    })
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.example.test/api/v1/Skill/general',
      expect.objectContaining({
        method: 'POST'
      })
    )
    const request = fetchMock.mock.calls[0][1]
    const body = request?.body as FormData
    expect(body).toBeInstanceOf(FormData)
    expect(body.getAll('files')).toEqual(files)
    expect(body.get('ProjectId')).toBe('10')
    expect(body.get('Selection')).toBe('{"1":{"2":[3]}}')
    expect(body.get('Name')).toBe('CIP import')
    expect(body.get('SkillName')).toBe('parse-config')
    expect(body.get('JsonArgs')).toBe('{"overwrite":true}')
    expect((request?.headers as Headers).has('Content-Type')).toBe(false)
  })

  it('supplies neutral structured arguments when optional values are omitted', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      new Response(null, { status: 204 })
    ) as jest.MockedFunction<typeof fetch>
    const general = new ProcessAssistantGeneralApi(createClient(fetchMock))

    await general.run({
      files: [],
      projectId: 10,
      name: 'Configuration import',
      skillName: 'procedure-configuration'
    })

    const body = fetchMock.mock.calls[0][1]?.body as FormData
    expect(body.get('Selection')).toBe('{}')
    expect(body.get('Name')).toBe('Configuration import')
    expect(body.get('SkillName')).toBe('procedure-configuration')
    expect(body.get('JsonArgs')).toBe('{}')
  })

  it('preserves Chinese filenames and contents through multipart encoding', async () => {
    const files = [
      new File(['first workbook'], '\u5de5\u827a\u914d\u7f6e.xlsx'),
      new File(['second workbook'], '\u9636\u6bb5\u914d\u7f6e.xls'),
      new File(['third workbook'], 'Phase \u914d\u7f6e\uff08\u6e05\u6d17\uff09.XLSX')
    ]
    const name = files.map(file => file.name).join(', ')
    const fetchMock = jest.fn().mockResolvedValue(
      new Response(JSON.stringify({
        success: true,
        message: null,
        result: null
      }), {
        headers: { 'Content-Type': 'application/json' }
      })
    ) as jest.MockedFunction<typeof fetch>
    const general = new ProcessAssistantGeneralApi(createClient(fetchMock))

    await general.run({
      files,
      projectId: 10,
      name,
      skillName: 'procedure-configuration'
    })

    const [url, options] = fetchMock.mock.calls[0]
    const request = new Request(url, options)
    expect(request.headers.get('Content-Type')).toMatch(
      /^multipart\/form-data; boundary=/
    )
    const decoded = await request.formData()
    const uploaded = decoded.getAll('files')
    expect(uploaded).toHaveLength(files.length)
    for (const [index, file] of files.entries()) {
      const received = uploaded[index]
      if (typeof received === 'string') {
        throw new Error('Expected an uploaded file, not a text field')
      }
      expect(received.name).toBe(file.name)
      expect(await received.arrayBuffer()).toEqual(await file.arrayBuffer())
    }
    expect(decoded.get('Name')).toBe(name)
    expect(decoded.get('SkillName')).toBe('procedure-configuration')
  })

  it('uses the direct skill export endpoints', async () => {
    const fetchMock = jest.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        success: true,
        message: null,
        result: 'generated-matrix-id'
      }), {
        headers: { 'Content-Type': 'application/json' }
      }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        fileSystemPath: 'D:\\Uploads\\generated.xlsx',
        url: '/Uploads/generated.xlsx',
        name: 'CIP-valve-matrix.xlsx'
      }), {
        headers: { 'Content-Type': 'application/json' }
      }))
      .mockResolvedValueOnce(new Response('matrix-content'))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        success: true,
        message: null,
        result: 'generated-pdf-id'
      }), {
        headers: { 'Content-Type': 'application/json' }
      }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        success: true,
        message: null,
        result: 'generated-zip-id'
      }), {
        headers: { 'Content-Type': 'application/json' }
      }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        fileSystemPath: 'D:\\Uploads\\generated.pdf',
        url: '/Uploads/generated.pdf',
        name: 'CIP-flow-path.pdf'
      }), {
        headers: { 'Content-Type': 'application/json' }
      }))
      .mockResolvedValueOnce(new Response('pdf-content')) as jest.MockedFunction<typeof fetch>
    const client = createClient(fetchMock)
    const matrices = new ProcessAssistantMatrixApi(client)
    const flowPaths = new ProcessAssistantFlowPathApi(client)

    await expect(matrices.create({
      projectId: 10,
      selection: {
        1: {
          2: [1, 2, 3],
          3: [4, 5]
        }
      },
      name: 'CIP-valve-matrix.xlsx'
    })).resolves.toEqual({
      success: true,
      message: null,
      result: 'generated-matrix-id'
    })
    const matrixResult = await matrices.result('generated/matrix id')
    expect(matrixResult).toEqual({
      fileSystemPath: 'D:\\Uploads\\generated.xlsx',
      url: '/Uploads/generated.xlsx',
      name: 'CIP-valve-matrix.xlsx'
    })
    if (!matrixResult) throw new Error('Expected matrix result metadata')
    const matrixFile = await matrices.download(matrixResult.url)
    await expect(matrixFile.blob.text()).resolves.toBe('matrix-content')
    await expect(flowPaths.create({
      projectId: 10,
      selection: {
        1: {
          2: [11, 12],
          3: [13]
        }
      },
      name: 'CIP-flow-path.pdf',
      isPdfMerge: true
    })).resolves.toEqual({
      success: true,
      message: null,
      result: 'generated-pdf-id'
    })
    await expect(flowPaths.create({
      projectId: 10,
      selection: {
        1: {
          2: [11, 12],
          3: [13]
        }
      },
      name: 'CIP-flow-path.zip',
      isPdfMerge: false
    })).resolves.toEqual({
      success: true,
      message: null,
      result: 'generated-zip-id'
    })
    const result = await flowPaths.result('generated/pdf id')
    expect(result).toEqual({
      fileSystemPath: 'D:\\Uploads\\generated.pdf',
      url: '/Uploads/generated.pdf',
      name: 'CIP-flow-path.pdf'
    })
    if (!result?.url) throw new Error('Expected flow path result download URL')
    const file = await flowPaths.download(result.url)
    await expect(file.blob.text()).resolves.toBe('pdf-content')

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'http://api.example.test/api/v1/Skill/valve-matrix',
      'http://api.example.test/api/v1/Skill/valve-matrix/result?id=generated%2Fmatrix%20id',
      'http://api.example.test/Uploads/generated.xlsx',
      'http://api.example.test/api/v1/Skill/flow-path',
      'http://api.example.test/api/v1/Skill/flow-path',
      'http://api.example.test/api/v1/Skill/flow-path/result?id=generated%2Fpdf%20id',
      'http://api.example.test/Uploads/generated.pdf'
    ])
    expect(fetchMock.mock.calls[0][1]?.body).toBe(
      JSON.stringify({
        projectId: 10,
        selection: {
          1: {
            2: [1, 2, 3],
            3: [4, 5]
          }
        },
        name: 'CIP-valve-matrix.xlsx'
      })
    )
    expect(fetchMock.mock.calls[3][1]?.body).toBe(
      JSON.stringify({
        projectId: 10,
        selection: {
          1: {
            2: [11, 12],
            3: [13]
          }
        },
        name: 'CIP-flow-path.pdf',
        isPdfMerge: true
      })
    )
    expect(fetchMock.mock.calls[4][1]?.body).toBe(
      JSON.stringify({
        projectId: 10,
        selection: {
          1: {
            2: [11, 12],
            3: [13]
          }
        },
        name: 'CIP-flow-path.zip',
        isPdfMerge: false
      })
    )
  })

  it('builds parent filters and encoded File paths from the live contract', async () => {
    const fetchMock = jest.fn().mockImplementation(() =>
      Promise.resolve(
        new Response('[]', {
          headers: { 'Content-Type': 'application/json' }
        })
      )
    ) as jest.MockedFunction<typeof fetch>
    const client = createClient(fetchMock)

    await new ProcessAssistantProcedureApi(client).list(4)
    await new ProcessAssistantOperationApi(client).list(7)
    await new ProcessAssistantPhaseApi(client).list(9)
    await new ProcessAssistantFileApi(client).download('stored file.dwg')

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'http://api.example.test/api/v1/Procedure?projectId=4',
      'http://api.example.test/api/v1/Operation?procedureId=7',
      'http://api.example.test/api/v1/Phase?operationId=9',
      'http://api.example.test/api/v1/File/download/stored%20file.dwg'
    ])
  })

  it('updates a Phase through the PUT endpoint', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      new Response(null, { status: 204 })
    ) as jest.MockedFunction<typeof fetch>
    const phase = { id: 20, name: 'Transfer', operationId: 9 }

    await new ProcessAssistantPhaseApi(createClient(fetchMock)).update(20, phase)

    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.example.test/api/v1/Phase/20',
      expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify(phase)
      })
    )
  })

  it('implements the complete Project endpoint contract', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        new Response('[]', {
          headers: { 'Content-Type': 'application/json' }
        })
      )
      .mockResolvedValueOnce(
        new Response('11', {
          headers: { 'Content-Type': 'application/json' }
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 11, name: 'Project 11' }), {
          headers: { 'Content-Type': 'application/json' }
        })
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        new Response('12', {
          headers: { 'Content-Type': 'application/json' }
        })
      ) as jest.MockedFunction<typeof fetch>
    const api = new ProcessAssistantProjectApi(createClient(fetchMock))

    await expect(api.list()).resolves.toEqual([])
    await expect(
      api.create({ name: 'Project 11', jsonData: '{"schemaVersion":1}' })
    ).resolves.toBe(11)
    await expect(api.get(11)).resolves.toEqual({ id: 11, name: 'Project 11' })
    await expect(api.update(11, { id: 11, name: 'Updated' })).resolves.toBeUndefined()
    await expect(
      api.saveStyle(11, JSON.stringify({ presentationProfile: { devices: [] } }))
    ).resolves.toBeUndefined()
    await expect(api.delete(11)).resolves.toBeUndefined()
    await expect(
      api.addV2({ name: 'Project 12', description: 'CIP', fileIds: [3, 4] })
    ).resolves.toBe(12)

    expect(fetchMock.mock.calls.map(([url, init]) => [url, init?.method])).toEqual([
      ['http://api.example.test/api/v1/Project', 'GET'],
      ['http://api.example.test/api/v1/Project', 'POST'],
      ['http://api.example.test/api/v1/Project/11', 'GET'],
      ['http://api.example.test/api/v1/Project/11', 'PUT'],
      ['http://api.example.test/api/v1/Project/savestyle/11', 'POST'],
      ['http://api.example.test/api/v1/Project/11', 'DELETE'],
      ['http://api.example.test/api/v1/Project/add-v2', 'POST']
    ])
    expect(fetchMock.mock.calls[1][1]?.body).toBe(
      JSON.stringify({ name: 'Project 11', jsonData: '{"schemaVersion":1}' })
    )
    expect(fetchMock.mock.calls[4][1]?.body).toBe(
      JSON.stringify({
        jsonData: JSON.stringify({ presentationProfile: { devices: [] } })
      })
    )
    expect(fetchMock.mock.calls[6][1]?.body).toBe(
      JSON.stringify({
        name: 'Project 12',
        description: 'CIP',
        fileIds: [3, 4]
      })
    )
  })
})