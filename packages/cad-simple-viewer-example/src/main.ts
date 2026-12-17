import {
  type AcApSimpleUiPlugin,
  type AcExDockPanelSide,
  type AcExToolbarItem,
  type AcExToolbarItemConfig,
  type AcExToolbarPlacement,
  type AcExToolbarState,
  createDefaultToolbarPresetMap,
  registerSimpleUiI18n,
  SIMPLE_UI_PLUGIN_NAME
} from '@mlightcad/cad-simple-ui-plugin'
import { registerSimpleUiPlugin } from '@mlightcad/cad-simple-ui-plugin/register'
import {
  AcApAnnotation,
  AcApDocManager,
  AcApI18n,
  AcApOpenDatabaseOptions,
  AcApOpenViewMode,
  AcApQNewCmd,
  AcApSettingManager,
  AcEdOpenMode,
  type AcTrView2d,
  applyUiTheme,
  isCompactUiLayout,
  layoutBackgroundSysVar,
  ML_UI_COMPACT_MAX_WIDTH
} from '@mlightcad/cad-simple-viewer'
import {
  AcCmColor,
  AcCmColorMethod,
  AcDbMText,
  type AcDbObjectId,
  AcDbSysVarManager,
  AcGePoint2d,
  log
} from '@mlightcad/data-model'
import { Brush, Eraser, FileUp, Languages, Palette, PanelLeft, Save, ToggleRight, Zap } from 'lucide'
import type { Object3D } from 'three'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'

import { setupAgentIntegration } from './agentIntegration'
import { createAgentToolbarItem } from './agentToolbarItem'
import { ProcessAssistantClient } from './api/processAssistantClient'
import {
  getProcessAssistantConfig,
  PROCESS_ASSISTANT_API_URL
} from './api/processAssistantConfig'
import {
  ProcessAssistantFlowPathApi,
  ProcessAssistantMatrixApi
} from './api/processAssistantExportApi'
import { ProcessAssistantFileApi } from './api/processAssistantFileApi'
import { ProcessAssistantGeneralApi } from './api/processAssistantGeneralApi'
import { ProcessAssistantOperationApi } from './api/processAssistantOperationApi'
import { ProcessAssistantPhaseApi } from './api/processAssistantPhaseApi'
import { ProcessAssistantProcedureApi } from './api/processAssistantProcedureApi'
import { ProcessAssistantProjectApi } from './api/processAssistantProjectApi'
import { ProcessAssistantProjectPackageApi } from './api/processAssistantProjectPackageApi'
import { injectAppShellResponsiveStyles } from './appShellResponsiveStyles'
import { AccountControls } from './auth/AccountControls'
import type { AuthService, AuthUser } from './auth/authService'
import { injectLoginStyles } from './auth/loginStyles'
import {
  BrushHighlightFeature,
  type BrushOperation,
  type BrushPaintMode
} from './brush/BrushHighlightFeature'
import { HighlightRenderScheduler } from './brush/HighlightRenderScheduler'
import { ManualCorrectionControls } from './brush/ManualCorrectionControls'
import { setupCompactPhaseSidebar } from './compactPhaseSidebar'
import { createDemoDockTabPanel } from './demoDockTabPanel'
import {
  applyDemoToolbarLayout,
  getCurrentDemoToolbarLayoutId,
  getDemoToolbarLayouts
} from './demoToolbarPresets'
import { DrawingLibraryModal } from './drawing-library/DrawingLibraryModal'
import { injectDrawingLibraryStyles } from './drawing-library/drawingLibraryStyles'
import { injectParsingDetailsStyles } from './drawing-library/parsingDetailsStyles'
import { extractPdiArchive } from './drawing-library/pdiArchive'
import { preloadDrawingParser } from './drawing-library/preloadDrawingParser'
import { ProcessAssistantDrawingRepository } from './drawing-library/ProcessAssistantDrawingRepository'
import type { DrawingRecord } from './drawing-library/types'
import { setupFileSidebarResize } from './fileSidebarResize'
import {
  calculateAutomaticFlowPaths,
  type DeviceFlowRuntime,
  haveFlowRulesChanged,
  resolveDeviceFlowPolicies
} from './flow/deviceFlowRuntime'
import {
  buildFlowGraphIndex,
  normalizeFlowHandle,
  resolveConfiguredDeviceMatch
} from './flow/flowGraph'
import type {
  FlowConnectionDocumentInput,
  ValveDebugOverlay,
  ValveDebugView
} from './flow/types'
import {
  createValveDebugFeature,
  defaultValveDebugLabels,
  type ValveDebugLocale
} from './flow/ValveDebugFeature'
import {
  type AppLocale,
  loadAppLocale,
  saveAppLocale,
  toggleAppLocale,
  translate
} from './locale'
import { DrawingAssetStore } from './phase/drawingAssetStore'
import { ManualHighlightCorrectionState } from './phase/manualHighlightCorrections'
import { resolveWorkspacePhase, shouldHotSwitchPhase } from './phase/phaseActivationUtils'
import {
  type PhaseConfigImportLabels,
  PhaseConfigImportModal
} from './phase/PhaseConfigImportModal'
import { injectPhaseConfigImportModalStyles } from './phase/phaseConfigImportModalStyles'
import {
  DeviceStateWarningNotifications,
  enrichManualHighlightDeviceStates,
  resolveDeviceStateDefinition,
  resolveManualHighlightDeviceState,
  resolveValveBrushStyleRefId
} from './phase/phaseDeviceStateRuntime'
import {
  collectHighlightHandleKeys,
  findStaleHighlightRootIds,
  retainUnresolvedFlowPaths
} from './phase/phaseFlowPathRuntime'
import { createPhaseIcon } from './phase/phaseIcons'
import { findPhaseOverlayStyleWarnings } from './phase/phaseOverlayStyleResolver'
import { PhaseSaveState, phaseSaveStatusText } from './phase/phaseSaveState'
import {
  type CopyPhaseRequest,
  type CopySequenceRequest,
  type DrawingAssociationRequest,
  type NewPhaseRequest,
  type NewSequenceRequest,
  PhaseWorkspacePanel
} from './phase/PhaseWorkspacePanel'
import {
  PhaseWorkspaceRepository,
  toPersistedPresentationProfile
} from './phase/phaseWorkspaceRepository'
import {
  clonePresentationProfile,
  createDefaultPresentationProfile,
  normalizePresentationProfile,
  PhaseWorkspaceStore
} from './phase/phaseWorkspaceStore'
import { injectPhaseWorkspaceStyles } from './phase/phaseWorkspaceStyles'
import { readDocumentTanks, TankLocator, type TankOption } from './phase/tankSelection'
import type {
  DeviceState,
  DeviceStateStyleDefinition,
  DrawingAssetRef,
  FlowPathStatus,
  FlowStateSnapshot,
  HighlightMode,
  PhaseSnapshot,
  PhaseWorkspaceState,
  PresentationProfile
} from './phase/types'
import { WorkspaceLoading, type WorkspaceLoadingTask } from './phase/workspaceLoading'
import { setupPhaseSidebarResize } from './phaseSidebarResize'
import { initializeDefaultDeviceStyles, initializeProjectDeviceStyles } from './presentation/defaultDeviceStyles'
import { buildHighlightBoundsMarkerPositions } from './presentation/highlightBoundsMarker'
import {
  HighlightStyleDialog,
  type HighlightStyleDraft
} from './presentation/HighlightStyleDialog'
import { PhasePresentationController } from './presentation/PhasePresentationController'
import {
  type ResolvedEntityPresentation,
  resolveEntityPresentation
} from './presentation/presentationStyleResolver'
import {
  type FlowHighlightLayer,
  resolveFlowHighlightLayers
} from './presentation/resolveFlowHighlightLayers'
import {
  resolveDevicePresetStyle,
  StyleSourceDialog,
  type StyleSourceSelection
} from './presentation/StyleSourceDialog'
import { upgradePreviewWideLines } from './presentation/upgradePreviewWideLines'
import { ProcessAssistantProjectRepository } from './project/ProcessAssistantProjectRepository'
import { ProjectManagementModal } from './project/ProjectManagementModal'
import { injectProjectManagementStyles } from './project/projectManagementStyles'
import { isProjectPidFile } from './project/projectPidFiles'
import type { ProjectRecord } from './project/types'
import { registerLazyPlugins } from './register'
import { buildPhaseReportSelection } from './report/buildPhaseReportSelection'
import type { PhaseReportProgress } from './report/phaseReportExportTypes'
import {
  ALL_REPORT_PROCESSES_ID,
  ReportManifestStore
} from './report/reportManifest'
import {
  type MatrixExportSelection,
  type PhaseReportExportOptions,
  ReportWorkspaceModal
} from './report/ReportWorkspaceModal'
import { injectReportWorkspaceStyles } from './report/reportWorkspaceStyles'
import { loadToolbarPreferences, saveToolbarPreferences, type ToolbarPreferences } from './toolbarPreferences'
import { injectConfirmationModalStyles } from './ui/confirmationModalStyles'
import { reportMessage, showWarningToast, type ToastTone } from './ui/Toast'
import { ToolbarPreferencesModal } from './ui/ToolbarPreferencesModal'
import { injectUiReferenceThemeStyles } from './uiReferenceThemeStyles'
import { localizeDom, translateUiText } from './uiTranslations'

const EXAMPLE_COMMAND_ALIASES = {
  LINE: ['LX'],
  CIRCLE: ['CI'],
  ZOOM: ['ZZ']
}

const ACTIVE_PROJECT_STORAGE_KEY =
  'cad-simple-viewer-example-active-project-id'
const BRUSH_STYLE_STORAGE_KEY =
  'cad-simple-viewer-example-brush-style-source'

const areEqualNumberSets = (
  left: readonly number[] | undefined,
  right: readonly number[] | undefined
): boolean => {
  const leftSet = new Set(left ?? [])
  const rightSet = new Set(right ?? [])
  if (leftSet.size !== rightSet.size) return false
  for (const value of leftSet) {
    if (!rightSet.has(value)) return false
  }
  return true
}

interface FlowConnectionBounds {
  minX: number
  minY: number
  maxX: number
  maxY: number
  width: number
  height: number
}

const CONNECTED_FLOW_STYLE = {
  color: 0x9c27b0,
  lineWidthPx: 3.5,
  opacity: 1,
  visible: true
} as const

// The raster helper layer contains the large regular grid used for P&ID
// positioning. Keep it hidden in the viewer and out of PDF content while
// retaining it for bounds lookup.
const PHI_RASTER_LAYER_NAME = '$PHI_RASTER'

const uniqueHandleKeys = (keys: string[]) => {
  return [
    ...new Set(
      keys
        .map(key => key.trim())
        .filter(Boolean)
        .map(key => key.replace(/^0+/, '') || '0')
    )
  ]
}

const handleKeysFromObjectId = (objectId: AcDbObjectId) => {
  const raw = String(objectId).trim()
  if (!raw) return []

  const withoutPrefix = raw.replace(/^0x/i, '')
  return uniqueHandleKeys([withoutPrefix.toUpperCase(), raw.toUpperCase()])
}

const isFiniteNumber = (value: unknown): value is number => {
  return typeof value === 'number' && Number.isFinite(value)
}

const parseFlowConnectionDocument = (
  jsonText: string
): FlowConnectionDocumentInput => {
  try {
    return JSON.parse(jsonText) as FlowConnectionDocumentInput
  } catch (parseError) {
    log.warn('Failed to parse flow connection json:', parseError)
    return {}
  }
}

const resolveFlowConnectionAreaBounds = (
  document: FlowConnectionDocumentInput
): FlowConnectionBounds | null => {
  const area = document.Areas?.[0]
  const min = area?.BoundingBox?.Min
  const max = area?.BoundingBox?.Max
  if (
    !isFiniteNumber(min?.X) ||
    !isFiniteNumber(min?.Y) ||
    !isFiniteNumber(max?.X) ||
    !isFiniteNumber(max?.Y)
  ) {
    return null
  }

  return {
    minX: min.X,
    minY: min.Y,
    maxX: max.X,
    maxY: max.Y,
    width: isFiniteNumber(area?.BoundingBox?.LengthX)
      ? area.BoundingBox.LengthX
      : max.X - min.X,
    height: isFiniteNumber(area?.BoundingBox?.LengthY)
      ? area.BoundingBox.LengthY
      : max.Y - min.Y
  }
}

let flowConnectionDocument: FlowConnectionDocumentInput = {}
let flowGraphIndex = buildFlowGraphIndex(flowConnectionDocument)
let flowConnectionPidBounds = resolveFlowConnectionAreaBounds(flowConnectionDocument)

const useFlowConnectionDocument = (jsonText?: string) => {
  flowConnectionDocument = jsonText
    ? parseFlowConnectionDocument(jsonText)
    : {}
  flowGraphIndex = buildFlowGraphIndex(flowConnectionDocument)
  flowConnectionPidBounds = resolveFlowConnectionAreaBounds(flowConnectionDocument)
}

const selectFlowConnectionDocumentAndView = (jsonText?: string) => {
  useFlowConnectionDocument(jsonText)
  const positionViewFromArea = () => {
    const view = AcApDocManager.instance.curView
    const bounds = flowConnectionPidBounds
    if (!view || !bounds) return

    const centerX = (bounds.minX + bounds.maxX) / 2
    const centerY = (bounds.minY + bounds.maxY) / 2
    const areaWidth = Math.max(bounds.width, Number.EPSILON)
    const areaHeight = Math.max(bounds.height, Number.EPSILON)
    const aspect = view.width / Math.max(view.height, 1)
    const camera = view.internalCamera
    if (!camera) return
    const frustum = camera.top
    const zoom = Math.min(
      (2 * aspect * frustum) / areaWidth,
      (2 * frustum) / areaHeight
    )

    view.flyTo(new AcGePoint2d(centerX, centerY), zoom)

    if (view.isProcessingEntities) {
      requestAnimationFrame(positionViewFromArea)
    }
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      positionViewFromArea()
    })
  })
}

type ColorWritable = {
  set(value: number): void
}

type PreviewMaterial = {
  color?: ColorWritable
  emissive?: ColorWritable
  uniforms?: Record<string, { value?: ColorWritable }>
  depthTest: boolean
  depthWrite: boolean
  needsUpdate: boolean
  dispose(): void
}

type PreviewGeometry = {
  dispose(): void
}

type PreviewObject = {
  renderOrder: number
  userData: Record<string, unknown>
  material?: PreviewMaterial | PreviewMaterial[] | null
  geometry?: PreviewGeometry | null
  traverse(callback: (object: PreviewObject) => void): void
}

type PreviewRoot = Object3D & PreviewObject & {
  name: string
  removeFromParent(): void
  clear(): void
}

type LayoutObjectHost = {
  add(object: PreviewRoot): void
}

class CadViewerApp {
  readonly ready: Promise<void>
  private readonly account: AccountControls
  private container: HTMLDivElement
  private fileInput: HTMLInputElement
  private viewerPane: HTMLElement
  private emptyState: HTMLDivElement
  private predefinedButtons: NodeListOf<HTMLButtonElement>
  private fileSidebarColumn: HTMLElement | null
  private fileSidebar: HTMLElement | null
  private fileSidebarBody: HTMLElement | null
  private fileSidebarToggle: HTMLButtonElement | null
  private fileSidebarSubtitle: HTMLSpanElement | null
  private pidDrawingLibraryButton: HTMLButtonElement
  private projectManagementButton: HTMLButtonElement
  private reportWorkspaceButton: HTMLButtonElement
  private dockButton: HTMLButtonElement
  private dockMenu: HTMLDivElement
  private dockOpenToggle: HTMLButtonElement
  private dockAddTabButton: HTMLButtonElement
  private dockSizeInput: HTMLInputElement
  private dockSizeLabel: HTMLSpanElement
  private toolbarLayoutSelect: HTMLSelectElement
  private viewerToolbarButton: HTMLButtonElement
  private viewerToolbarMenu: HTMLDivElement
  private viewerToolbarVisibilityToggle: HTMLButtonElement
  private viewerToolbarCollapseToggle: HTMLButtonElement
  private viewerToolbarEdgeOffsetInput: HTMLInputElement
  private viewerToolbarPlacementButtons: NodeListOf<HTMLButtonElement>
  private devToolbar: HTMLElement
  private dockMenuOpen = false
  private demoDockTabCount = 0
  private viewerToolbarMenuOpen = false
  private readonly toolbarPreferenceUserId: string
  private toolbarPreferences: ToolbarPreferences
  private toolbarPreferencesModal?: ToolbarPreferencesModal
  private applyingToolbarPreferences = false
  private appLocale: AppLocale = loadAppLocale()
  private phaseConfigFiles: File[] = []
  private isInitialized = false
  private hasOpenedFile = false
  private isLoadingFile = false
  private readonly workspaceLoading = new WorkspaceLoading({
    show: message => AcApDocManager.instance.showBusyIndicator(message),
    setMessage: message => AcApDocManager.instance.setBusyIndicatorMessage(message),
    hide: () => AcApDocManager.instance.hideBusyIndicator(),
    changed: active => {
      if (active) {
        this.brushHighlightFeature?.suspend()
        this.valveDebugFeature?.resetBrushDebug()
        this.syncManualCorrectionControls()
        this.getSimpleUiPlugin()?.refreshToolbar()
        this.updateEmptyStateVisibility()
      } else this.finishLoadingState()
    }
  })
  private openHighlightRoots = new Map<
    AcDbObjectId,
    Map<string, PreviewRoot>
  >()
  private openHighlightGroups = new Map<AcDbObjectId, Set<AcDbObjectId>>()
  private openHighlightConnections = new Map<AcDbObjectId, Set<number>>()
  private openHighlightPaths = new Map<AcDbObjectId, FlowPathStatus>()
  private activeFlowPathId?: string
  private valveDeviceStates = new Map<AcDbObjectId, DeviceState>()
  private flowRuntimeCache?: {
    graph: typeof flowGraphIndex
    store: PhaseWorkspaceStore
    value: DeviceFlowRuntime
  }
  private readonly deviceStateWarningNotifications = new DeviceStateWarningNotifications()
  private readonly phaseTextNoteIds = new Map<AcDbObjectId, string>()
  private readonly phaseTextNoteCreatedAt = new Map<AcDbObjectId, string>()
  private readonly manualCorrections = new ManualHighlightCorrectionState()
  private highlightMode: HighlightMode = 'manual'
  private brushStrokeStyleRefId?: string
  private manualCorrectionControls?: ManualCorrectionControls
  private manualCorrectionScope = 0
  private readonly manualHighlightRender = new HighlightRenderScheduler<AcDbObjectId>(ids => {
    this.syncOpenHighlightRoots(ids)
    this.syncManualCorrectionControls()
  })
  private readonly phasePresentationController = new PhasePresentationController()
  private phaseStore = new PhaseWorkspaceStore()
  private readonly projectPresentationProfiles = new Map<
    number,
    PresentationProfile
  >()
  private phaseRepository?: PhaseWorkspaceRepository
  private readonly reportStore = ReportManifestStore.load()
  private readonly drawingAssetStore = new DrawingAssetStore()
  private readonly processAssistantClient = new ProcessAssistantClient({
    baseUrl: PROCESS_ASSISTANT_API_URL
  })
  private readonly processAssistantFileApi = new ProcessAssistantFileApi(
    this.processAssistantClient
  )
  private readonly processAssistantGeneralApi = new ProcessAssistantGeneralApi(
    this.processAssistantClient
  )
  private readonly processAssistantProjectApi = new ProcessAssistantProjectApi(
    this.processAssistantClient
  )
  private readonly projectPackageApi = new ProcessAssistantProjectPackageApi(
    this.processAssistantClient
  )
  private readonly processAssistantProcedureApi =
    new ProcessAssistantProcedureApi(this.processAssistantClient)
  private readonly processAssistantOperationApi =
    new ProcessAssistantOperationApi(this.processAssistantClient)
  private readonly processAssistantPhaseApi = new ProcessAssistantPhaseApi(
    this.processAssistantClient
  )
  private readonly processAssistantFlowPathApi = new ProcessAssistantFlowPathApi(
    this.processAssistantClient
  )
  private readonly processAssistantMatrixApi = new ProcessAssistantMatrixApi(
    this.processAssistantClient
  )
  private readonly projectRepository = new ProcessAssistantProjectRepository(
    this.processAssistantProjectApi
  )
  private readonly drawingLibraryRepository =
    new ProcessAssistantDrawingRepository(this.processAssistantFileApi)
  private readonly phaseConfigImportModal = new PhaseConfigImportModal(
    () => this.processAssistantGeneralApi.listSkills()
  )
  private phasePanel?: PhaseWorkspacePanel
  private tankOptions: TankOption[] = []
  private readonly tankLocator = new TankLocator(handleKey => {
    const objectId = this.resolveObjectIdByHandleKey(handleKey)
    return objectId == null ? undefined : this.createValveDebugOverlay([objectId], 'locator') ?? undefined
  })
  private drawingLibrary?: DrawingLibraryModal
  private projectManagement?: ProjectManagementModal
  private reportWorkspace?: ReportWorkspaceModal
  private loadedPhase?: { processId: string; sequenceId: string; phaseId: string }
  private loadedDrawingAssetId?: string
  private pendingPhase?: {
    processId: string
    sequenceId: string
    phaseId: string
    token: number
  }
  private readonly backendPhaseSaveTimers = new Map<string, number>()
  private readonly phaseSaveState = new PhaseSaveState()
  private readonly phaseSaveTasks = new Map<string, Promise<void>>()
  private presentationSaveTask?: Promise<void>
  private phaseActivationToken = 0
  private projectLoadToken = 0
  private activeProject?: ProjectRecord
  private activeProjectId?: number
  private valveDebugFeature?: ReturnType<typeof createValveDebugFeature>
  private brushHighlightFeature?: BrushHighlightFeature
  private brushStyleSelection?: StyleSourceSelection

  constructor(authService?: AuthService, user?: AuthUser) {
    this.toolbarPreferenceUserId = authService && user
      ? authService.mode === 'demo' ? `demo:${user.name}` : `remote:${user.id}`
      : 'local:default'
    this.toolbarPreferences = loadToolbarPreferences(this.toolbarPreferenceUserId, { getItem: key => localStorage.getItem(key) })
    registerSimpleUiI18n()
    for (const locale of ['en', 'zh'] as const) {
      AcApI18n.mergeLocaleMessage(locale, {
        simpleUi: {
          toolbar: {
            highlightAuto: translateUiText(locale, '全局高亮模式'),
            highlightAutoOn: translateUiText(locale, '全局模式：自动'),
            highlightAutoOff: translateUiText(locale, '全局模式：手动')
          }
        }
      })
    }
    this.container = document.getElementById('cad-container') as HTMLDivElement
    this.fileInput = document.getElementById(
      'fileInputElement'
    ) as HTMLInputElement
    this.viewerPane = document.getElementById('viewerPane') as HTMLElement
    this.emptyState = document.getElementById('emptyState') as HTMLDivElement
    this.predefinedButtons = document.querySelectorAll(
      '#predefinedFileList .file-list-item'
    ) as NodeListOf<HTMLButtonElement>
    this.fileSidebarColumn = document.getElementById('fileSidebarColumn')
    this.fileSidebar = document.getElementById('fileSidebar')
    this.fileSidebarBody = document.getElementById('fileSidebarBody')
    this.fileSidebarToggle = document.getElementById(
      'fileSidebarToggle'
    ) as HTMLButtonElement | null
    this.fileSidebarSubtitle = document.getElementById(
      'fileSidebarSubtitle'
    ) as HTMLSpanElement | null
    this.pidDrawingLibraryButton = document.getElementById(
      'pidDrawingLibraryButton'
    ) as HTMLButtonElement
    this.projectManagementButton = document.getElementById(
      'projectManagementButton'
    ) as HTMLButtonElement
    this.reportWorkspaceButton = document.getElementById(
      'reportWorkspaceButton'
    ) as HTMLButtonElement
    this.dockButton = document.getElementById(
      'devDockButton'
    ) as HTMLButtonElement
    this.dockMenu = document.getElementById('devDockMenu') as HTMLDivElement
    this.dockOpenToggle = document.getElementById(
      'devDockOpenToggle'
    ) as HTMLButtonElement
    this.dockAddTabButton = document.getElementById(
      'devDockAddTab'
    ) as HTMLButtonElement
    this.dockSizeInput = document.getElementById(
      'devDockSizeInput'
    ) as HTMLInputElement
    this.dockSizeLabel = document.getElementById(
      'devDockSizeLabel'
    ) as HTMLSpanElement
    this.toolbarLayoutSelect = document.getElementById(
      'devToolbarLayoutSelect'
    ) as HTMLSelectElement
    this.viewerToolbarButton = document.getElementById(
      'devViewerToolbarButton'
    ) as HTMLButtonElement
    this.viewerToolbarMenu = document.getElementById(
      'devViewerToolbarMenu'
    ) as HTMLDivElement
    this.viewerToolbarVisibilityToggle = document.getElementById(
      'devViewerToolbarVisibilityToggle'
    ) as HTMLButtonElement
    this.viewerToolbarCollapseToggle = document.getElementById(
      'devViewerToolbarCollapseToggle'
    ) as HTMLButtonElement
    this.viewerToolbarEdgeOffsetInput = document.getElementById(
      'devViewerToolbarEdgeOffset'
    ) as HTMLInputElement
    this.viewerToolbarPlacementButtons = document.querySelectorAll(
      '[data-viewer-toolbar-placement]'
    ) as NodeListOf<HTMLButtonElement>
    this.devToolbar = document.getElementById('appToolbar') as HTMLElement
    this.account = new AccountControls(authService, user, undefined, () => this.openToolbarPreferences())
    this.devToolbar.append(this.account.element)
    this.setupLanguageToggle()
    this.setupFileHandling()
    this.setupPredefinedFileActions()
    this.setupMobileSidebar()
    const fileSidebarResizeHandle = document.getElementById(
      'fileSidebarResizeHandle'
    )
    if (this.fileSidebarColumn && fileSidebarResizeHandle) {
      setupFileSidebarResize(this.fileSidebarColumn, fileSidebarResizeHandle)
    }
    this.setupDrawingLibrary()
    this.setupProjectManagement()
    this.setupReportWorkspace()
    this.setupDockMenu()
    this.setupViewerToolbarMenu()
    this.updateEmptyStateVisibility()
    this.applyAppLocale()
    this.ready = this.initialize()
  }

  private setupLanguageToggle() {
    const button = document.getElementById(
      'languageToggleButton'
    ) as HTMLButtonElement | null
    if (!button) throw new Error('Language toggle button was not found')
    button.replaceChildren(createPhaseIcon(Languages))
    const phaseToggle = document.getElementById(
      'phaseSidebarToggleButton'
    ) as HTMLButtonElement | null
    phaseToggle?.prepend(createPhaseIcon(PanelLeft))
    button.addEventListener('click', () => {
      this.appLocale = toggleAppLocale(this.appLocale)
      saveAppLocale(this.appLocale)
      this.applyAppLocale()
    })
    AcApI18n.events.localeChanged.addEventListener(event => {
      if (event.new !== 'en' && event.new !== 'zh') return
      if (event.new === this.appLocale) return
      this.appLocale = event.new
      saveAppLocale(this.appLocale)
      this.applyAppLocale()
    })
  }

  private applyAppLocale() {
    document.documentElement.lang = this.appLocale === 'zh' ? 'zh-CN' : 'en'
    if (AcApI18n.currentLocale !== this.appLocale) {
      AcApI18n.setCurrentLocale(this.appLocale)
    }
    const setText = (selector: string, key: Parameters<typeof translate>[1]) => {
      const element = document.querySelector<HTMLElement>(selector)
      if (element) element.textContent = translate(this.appLocale, key)
    }
    const setLabel = (selector: string, key: Parameters<typeof translate>[1]) => {
      const element = document.querySelector<HTMLElement>(selector)
      if (element) element.setAttribute('aria-label', translate(this.appLocale, key))
    }
    setLabel('#appToolbar', 'appToolbarAria')
    setText('#appToolbarSubtitle', 'appToolbarSubtitle')
    setText('#appToolbarProjectLabel', 'projectLabel')
    setText('#appToolbarDrawingLabel', 'drawingLabel')
    setText('#phaseSidebarToggleLabel', 'phasePanelToggle')
    setLabel('#phaseSidebarToggleButton', 'phasePanelToggle')
    setLabel('#phaseSidebarScrim', 'phasePanelClose')
    setText('#phaseSidebarTitle', 'workspaceTitle')
    setLabel('.phase-sidebar', 'workspaceAria')
    setLabel('#phaseSidebarResizeHandle', 'resizeAria')
    setLabel('.phase-contextbar', 'contextAria')
    setText('.phase-context-field:nth-of-type(1) span', 'process')
    setText('.phase-context-field:nth-of-type(2) span', 'sequence')
    setText('.phase-context-field:nth-of-type(3) span', 'phase')
    setLabel('#phaseContextProcess', 'selectProcess')
    setLabel('#phaseContextSequence', 'selectSequence')
    setLabel('#phaseContextPhase', 'selectPhase')
    setText('#phaseConfigImport span', 'importConfig')
    setLabel('#phaseConfigImport', 'importConfigHint')
    const importButton = document.getElementById('phaseConfigImport')
    importButton?.setAttribute(
      'title',
      translate(this.appLocale, 'importConfigHint')
    )
    this.syncPhaseConfigImportLabel()
    setText('#phaseContextSave span', 'savePhase')
    setLabel('#phaseContextSave', 'savePhase')
    const button = document.getElementById('languageToggleButton')
    const buttonLabel = translate(this.appLocale, 'languageButton')
    button?.setAttribute('aria-label', buttonLabel)
    button?.setAttribute('title', translate(this.appLocale, 'switchTo'))
    this.phasePanel?.render()
    this.reportWorkspace?.refreshLocale()
    this.syncPhaseContextBar()
    this.syncDockMenuState()
    this.syncViewerToolbarMenuState()
    this.updateEmptyStateVisibility()
    localizeDom(document, this.appLocale)
    this.account.refreshLocale()
    this.valveDebugFeature?.setLocale(this.appLocale as ValveDebugLocale)
  }

  private setupReportWorkspace() {
    injectReportWorkspaceStyles()
    this.reportWorkspace = new ReportWorkspaceModal(
      () => this.phaseStore.snapshot(),
      this.reportStore,
      {
        export: (options, signal, onProgress) =>
          this.exportPhaseReport(options, signal, onProgress),
        exportMatrix: (selection, signal) =>
          this.exportMatrix(selection, signal)
      },
      () => this.appLocale
    )
    this.reportWorkspaceButton.addEventListener('click', () => {
      this.captureLoadedPhaseState()
      this.reportWorkspace?.open()
    })
  }

  private setupDrawingLibrary() {
    injectDrawingLibraryStyles()
    this.drawingLibrary = new DrawingLibraryModal(
      this.drawingLibraryRepository,
      {
        open: record => this.openLibraryDrawing(record)
      },
      () => this.appLocale
    )
    this.pidDrawingLibraryButton.addEventListener('click', () => {
      this.captureLoadedPhaseState()
      void this.drawingLibrary?.open()
    })
  }

  private setupProjectManagement() {
    injectProjectManagementStyles()
    this.projectManagement = new ProjectManagementModal(
      this.projectRepository,
      this.drawingLibraryRepository,
      {
        onSelect: project => this.switchProject(project),
        getLoadedProject: () => this.activeProject,
        onDelete: projectId => this.handleDeletedProject(projectId),
        onExport: async projectId => {
          const result = await this.projectPackageApi.exportPackage(projectId)
          const url = URL.createObjectURL(result.blob)
          const anchor = document.createElement('a')
          anchor.href = url
          anchor.download = result.fileName
          document.body.append(anchor)
          try {
            anchor.click()
          } finally {
            anchor.remove()
            queueMicrotask(() => URL.revokeObjectURL(url))
          }
        },
        onImport: (file, requestId) => this.projectPackageApi.importPackage(file, requestId),
        onImported: result => {
          this.projectPresentationProfiles.delete(result.projectId)
          if (this.activeProjectId === result.projectId) {
            this.clearProjectWorkspace()
            this.showEmptyWorkspaceDrawing()
          }
        }
      },
      () => this.appLocale
    )
    this.projectManagementButton.addEventListener('click', () => {
      void this.projectManagement?.open()
    })
  }

  private async openLibraryDrawing(record: DrawingRecord) {
    await this.initialize()
    this.captureLoadedPhaseState()
    this.invalidateLoadedPhaseBinding()
    this.setLoadingState(true)
    try {
      const content = await this.drawingLibraryRepository.getContent(record.id)
      const success = await AcApDocManager.instance.openDocument(
        record.originalFileName,
        content,
        {
          minimumChunkSize: 1000,
          progressiveRendering: true,
          mode: AcEdOpenMode.Write,
          openViewMode: AcApOpenViewMode.Saved,
          sysVars: { lwdisplay: false }
        }
      )
      if (!success) throw new Error(`无法打开 ${record.name}`)
      selectFlowConnectionDocumentAndView()
      this.predefinedButtons.forEach(item => item.classList.remove('active'))
      document.title = record.name
      this.showMessage(`Successfully loaded: ${record.name}`, 'success')
    } finally {
      this.finishLoadingState()
    }
  }

  private async exportPhaseReport(
    options: PhaseReportExportOptions,
    signal: AbortSignal,
    onProgress: (progress: PhaseReportProgress) => void
  ) {
    await this.initialize()
    this.captureLoadedPhaseState()
    if (this.activeProjectId === undefined) {
      throw new Error('PDF export requires an active Project')
    }
    const selection = buildPhaseReportSelection(
      options,
      (value, label) => this.requireExportBackendId(value, label)
    )
    const total = options.pages.length
    const exportedFile = await this.createFlowPathExport(
      selection,
      options.fileName,
      options.mode === 'merged',
      signal
    )
    onProgress({ completed: total, total, pageNumber: total, sequenceId: '', phaseId: '' })
    return {
      status: 'completed',
      fileName: exportedFile.fileName,
      bytes: exportedFile.bytes
    } as const
  }

  private async createFlowPathExport(
    selection: Record<string, Record<string, number[]>>,
    fileName: string,
    isPdfMerge: boolean,
    signal: AbortSignal
  ) {
    const response = await this.processAssistantFlowPathApi.create({
      projectId: this.activeProjectId!,
      selection,
      name: fileName,
      isPdfMerge
    }, signal)
    if (!response.success || !response.result) {
      throw new Error(response.message ?? 'Flow path PDF export failed')
    }
    const result = await this.processAssistantFlowPathApi.waitForResult(response.result, signal)
    const file = await this.processAssistantFlowPathApi.download(
      result.url,
      signal
    )
    const urlFileName = result.url.split(/[?#]/, 1)[0].split('/').pop()
    return {
      fileName: urlFileName ? decodeURIComponent(urlFileName) : result.name || fileName,
      bytes: new Uint8Array(await file.blob.arrayBuffer())
    }
  }

  private async exportMatrix(
    selection: MatrixExportSelection,
    signal: AbortSignal
  ) {
    if (this.activeProjectId === undefined) {
      throw new Error('Matrix export requires an active Project')
    }
    const selectedSequenceIds = new Set(selection.sequenceIds)
    const selectedPhaseIds = new Set(selection.phaseIds)
    const workspace = this.phaseStore.snapshot()
    const processes = selection.processId === ALL_REPORT_PROCESSES_ID
      ? workspace.processes
      : workspace.processes.filter(item => item.id === selection.processId)
    if (processes.length === 0) throw new Error('Selected Process does not exist')
    const matrixSelection = Object.fromEntries(
      processes.map(process => [
        String(this.requireExportBackendId(process.id, 'Process')),
        Object.fromEntries(
          process.sequences
            .filter(sequence => selectedSequenceIds.has(sequence.id))
            .map(sequence => [
              String(this.requireExportBackendId(sequence.id, 'Sequence')),
              sequence.phases
                .filter(phase => selectedPhaseIds.has(phase.id))
                .map(phase => this.requireExportBackendId(phase.id, 'Phase'))
            ])
            .filter(([, phaseIds]) => phaseIds.length > 0)
        )
      ]).filter(([, sequences]) => Object.keys(sequences).length > 0)
    )
    const response = await this.processAssistantMatrixApi.create({
      projectId: this.activeProjectId,
      selection: matrixSelection,
      name: selection.fileName
    }, signal)
    if (!response.success || !response.result) {
      throw new Error(response.message ?? 'Matrix export failed')
    }
    const result = await this.waitForMatrixResult(response.result, signal)
    const file = await this.processAssistantMatrixApi.download(result.url, signal)
    const urlFileName = result.url.split(/[?#]/, 1)[0].split('/').pop()
    return {
      fileName: urlFileName
        ? decodeURIComponent(urlFileName)
        : result.name || selection.fileName || `device-matrix.${selection.format.toLowerCase()}`,
      bytes: new Uint8Array(await file.blob.arrayBuffer())
    }
  }

  private async waitForMatrixResult(id: string, signal: AbortSignal) {
    const deadline = Date.now() + 120_000
    while (!signal.aborted && Date.now() < deadline) {
      const result = await this.processAssistantMatrixApi.result(id, signal)
      if (result?.url) return result
      await new Promise<void>((resolve, reject) => {
        const handleAbort = () => {
          window.clearTimeout(timeout)
          reject(new DOMException('Export canceled', 'AbortError'))
        }
        const timeout = window.setTimeout(() => {
          signal.removeEventListener('abort', handleAbort)
          resolve()
        }, 1000)
        signal.addEventListener('abort', handleAbort, { once: true })
      })
    }
    if (signal.aborted) throw new DOMException('Export canceled', 'AbortError')
    throw new Error('Timed out waiting for the Matrix export result')
  }

  private requireExportBackendId(value: string, label: string) {
    const id = Number(value)
    if (!Number.isInteger(id) || id < 1) {
      throw new Error(`${label} ID must be a positive backend integer`)
    }
    return id
  }

  private setDrawingBackground(enabled: boolean) {
    const view = AcApDocManager.instance.curView as AcTrView2d
    const doc = AcApDocManager.instance.curDocument
    const color = new AcCmColor(AcCmColorMethod.ByColor)
    color.setRGB(enabled ? 255 : 0, enabled ? 255 : 0, enabled ? 255 : 0)

    if (doc) {
      const variableName = layoutBackgroundSysVar(
        view.activeLayoutBtrId === view.modelSpaceBtrId
      )
      AcDbSysVarManager.instance().setVar(variableName, color, doc.database)
    } else {
      view.backgroundColor = enabled ? 0xffffff : 0x000000
    }
  }

  private setupDockMenu() {
    this.dockButton.addEventListener('click', event => {
      event.stopPropagation()
      void this.toggleDockMenu()
    })

    this.dockOpenToggle.addEventListener('click', event => {
      event.stopPropagation()
      void this.toggleDockPanelOpen()
    })

    this.dockAddTabButton.addEventListener('click', event => {
      event.stopPropagation()
      void this.addDemoDockTab()
    })

    this.dockSizeInput.addEventListener('change', () => {
      void this.applyDockPanelSize()
    })

    document.addEventListener('pointerdown', event => {
      if (!this.dockMenuOpen) return
      if (!(event.target instanceof Node)) return
      if (
        this.dockMenu.contains(event.target) ||
        this.dockButton.contains(event.target)
      ) {
        return
      }
      this.closeDockMenu()
    })
  }

  private async toggleDockMenu() {
    if (this.dockMenuOpen) {
      this.closeDockMenu()
      return
    }
    this.closeViewerToolbarMenu()
    await this.initialize()
    if (!this.isDevToolbarEnabled()) return
    this.openDockMenu()
  }

  private openDockMenu() {
    this.syncDockMenuState()
    this.dockMenu.hidden = false
    this.positionToolbarMenu(this.dockButton, this.dockMenu)
    this.dockMenuOpen = true
    this.dockButton.setAttribute('aria-expanded', 'true')
  }

  private closeDockMenu() {
    this.dockMenu.hidden = true
    this.dockMenuOpen = false
    this.dockButton.setAttribute('aria-expanded', 'false')
  }

  private isDockSizeVertical(side: AcExDockPanelSide | undefined): boolean {
    return side === 'top' || side === 'bottom'
  }

  private async toggleDockPanelOpen() {
    await this.initialize()

    const plugin = this.getSimpleUiPlugin()
    if (!plugin) {
      this.showMessage('Simple UI plugin is not loaded', 'error')
      return
    }

    const nextOpen = !plugin.isDockPanelOpen()
    if (nextOpen) {
      if (!plugin.setDockPanelOpen(true)) {
        this.showMessage('Dock panel is not available', 'error')
        return
      }
    } else if (!plugin.setDockPanelOpen(false)) {
      this.showMessage('Dock panel is not available', 'error')
      return
    }

    this.syncDockMenuState()
    this.showMessage(
      nextOpen ? 'Dock panel opened' : 'Dock panel closed',
      'success'
    )
  }

  private async addDemoDockTab() {
    await this.initialize()

    const plugin = this.getSimpleUiPlugin()
    if (!plugin) {
      this.showMessage('Simple UI plugin is not loaded', 'error')
      return
    }

    this.demoDockTabCount += 1
    const tabNumber = this.demoDockTabCount
    const tabId = `demo-${tabNumber}`

    const added = plugin.addDockPanelTab({
      id: tabId,
      label: `Demo ${tabNumber}`,
      content: createDemoDockTabPanel(tabNumber, () => this.appLocale)
    })

    if (!added) {
      this.demoDockTabCount -= 1
      this.showMessage('Failed to add dock tab', 'error')
      return
    }

    this.syncDockMenuState()
    this.showMessage(`Added dock tab: Demo ${tabNumber}`, 'success')
  }

  private async applyDockPanelSize() {
    await this.initialize()

    const plugin = this.getSimpleUiPlugin()
    if (!plugin) {
      this.showMessage('Simple UI plugin is not loaded', 'error')
      return
    }

    const size = Number.parseInt(this.dockSizeInput.value, 10)
    if (!Number.isFinite(size) || size < 120) {
      this.syncDockMenuState()
      this.showMessage('Dock size must be at least 120px', 'error')
      return
    }

    if (!plugin.setDockPanelSize(size)) {
      this.showMessage('Dock panel is not available', 'error')
      return
    }

    this.syncDockMenuState()
    const side = plugin.getDockPanelSide()
    const dimension = this.isDockSizeVertical(side) ? 'height' : 'width'
    this.showMessage(`Dock ${dimension}: ${size}px`, 'success')
  }

  private syncDockMenuState() {
    const plugin = this.getSimpleUiPlugin()
    const enabled = this.isDevToolbarEnabled() && Boolean(plugin)
    const isOpen = plugin?.isDockPanelOpen() ?? false
    const side = plugin?.getDockPanelSide()
    const size =
      plugin?.getDockPanelSize() ?? (this.isDockSizeVertical(side) ? 240 : 280)

    this.dockButton.disabled = !enabled
    this.dockOpenToggle.disabled = !enabled
    this.dockAddTabButton.disabled = !enabled
    this.dockOpenToggle.textContent = translateUiText(this.appLocale, isOpen ? 'Close Dock' : 'Open Dock')
    this.dockSizeInput.disabled = !enabled
    this.dockSizeInput.value = String(size)
    this.dockSizeLabel.textContent = translateUiText(this.appLocale, this.isDockSizeVertical(side)
      ? 'Height (px)'
      : 'Width (px)')
    this.dockButton.textContent = translateUiText(this.appLocale, 'Dock')
  }

  private setupViewerToolbarMenu() {
    this.toolbarLayoutSelect.innerHTML = ''
    for (const layout of getDemoToolbarLayouts(this.appLocale)) {
      const option = document.createElement('option')
      option.value = layout.id
      option.textContent = layout.label
      this.toolbarLayoutSelect.appendChild(option)
    }

    this.toolbarLayoutSelect.addEventListener('click', event => {
      event.stopPropagation()
    })
    this.toolbarLayoutSelect.addEventListener('change', event => {
      event.stopPropagation()
      void this.applyToolbarLayout(this.toolbarLayoutSelect.value)
    })

    this.viewerToolbarButton.addEventListener('click', event => {
      event.stopPropagation()
      void this.toggleViewerToolbarMenu()
    })

    this.viewerToolbarPlacementButtons.forEach(button => {
      button.addEventListener('click', event => {
        event.stopPropagation()
        const placement = button.dataset.viewerToolbarPlacement as
          | AcExToolbarPlacement
          | undefined
        if (!placement) return
        void this.applyViewerToolbarPlacement(placement)
      })
    })

    this.viewerToolbarVisibilityToggle.addEventListener('click', event => {
      event.stopPropagation()
      void this.toggleViewerToolbarVisibility()
    })

    this.viewerToolbarCollapseToggle.addEventListener('click', event => {
      event.stopPropagation()
      void this.toggleViewerToolbarCollapsed()
    })

    this.viewerToolbarEdgeOffsetInput.addEventListener('change', () => {
      void this.applyViewerToolbarEdgeOffset()
    })

    document.addEventListener('pointerdown', event => {
      if (!this.viewerToolbarMenuOpen) return
      if (!(event.target instanceof Node)) return
      if (
        this.viewerToolbarMenu.contains(event.target) ||
        this.viewerToolbarButton.contains(event.target)
      ) {
        return
      }
      this.closeViewerToolbarMenu()
    })
  }

  private async toggleViewerToolbarMenu() {
    if (this.viewerToolbarMenuOpen) {
      this.closeViewerToolbarMenu()
      return
    }
    this.closeDockMenu()
    await this.initialize()
    if (!this.isDevToolbarEnabled()) return
    this.openViewerToolbarMenu()
  }

  private openViewerToolbarMenu() {
    this.syncViewerToolbarMenuState()
    this.viewerToolbarMenu.hidden = false
    this.positionToolbarMenu(this.viewerToolbarButton, this.viewerToolbarMenu)
    this.viewerToolbarMenuOpen = true
    this.viewerToolbarButton.setAttribute('aria-expanded', 'true')
  }

  private closeViewerToolbarMenu() {
    this.viewerToolbarMenu.hidden = true
    this.viewerToolbarMenuOpen = false
    this.viewerToolbarButton.setAttribute('aria-expanded', 'false')
  }

  private async applyViewerToolbarPlacement(placement: AcExToolbarPlacement) {
    await this.initialize()

    const plugin = this.getSimpleUiPlugin()
    if (!plugin) {
      this.showMessage('Simple UI plugin is not loaded', 'error')
      return
    }

    if (!plugin.setToolbarPlacement(placement)) {
      this.showMessage('Viewer toolbar is not available', 'error')
      return
    }

    this.syncViewerToolbarMenuState()
    this.showMessage(`Viewer toolbar position: ${placement}`, 'success')
  }

  private async toggleViewerToolbarVisibility() {
    await this.initialize()

    const plugin = this.getSimpleUiPlugin()
    if (!plugin) {
      this.showMessage('Simple UI plugin is not loaded', 'error')
      return
    }

    const nextVisible = !plugin.isToolbarVisible()
    if (!plugin.setToolbarVisible(nextVisible)) {
      this.showMessage('Viewer toolbar is not available', 'error')
      return
    }

    this.syncViewerToolbarMenuState()
    this.showMessage(
      nextVisible ? 'Viewer toolbar shown' : 'Viewer toolbar hidden',
      'success'
    )
  }

  private async toggleViewerToolbarCollapsed() {
    await this.initialize()

    const plugin = this.getSimpleUiPlugin()
    if (!plugin) {
      this.showMessage('Simple UI plugin is not loaded', 'error')
      return
    }

    const nextCollapsed = !plugin.isToolbarCollapsed()
    if (!plugin.setToolbarCollapsed(nextCollapsed)) {
      this.showMessage('Viewer toolbar collapse is not available', 'error')
      return
    }

    this.syncViewerToolbarMenuState()
    this.showMessage(
      nextCollapsed ? 'Viewer toolbar collapsed' : 'Viewer toolbar expanded',
      'success'
    )
  }

  private async applyViewerToolbarEdgeOffset() {
    await this.initialize()

    const plugin = this.getSimpleUiPlugin()
    if (!plugin) {
      this.showMessage('Simple UI plugin is not loaded', 'error')
      return
    }

    const offset = Number.parseInt(this.viewerToolbarEdgeOffsetInput.value, 10)
    if (!Number.isFinite(offset) || offset < 0) {
      this.syncViewerToolbarMenuState()
      this.showMessage('Edge inset must be a non-negative number', 'error')
      return
    }

    if (!plugin.setToolbarEdgeOffset(offset)) {
      this.showMessage('Viewer toolbar is not available', 'error')
      return
    }

    this.syncViewerToolbarMenuState()
    this.showMessage(`Toolbar edge inset: ${offset}px`, 'success')
  }

  private syncViewerToolbarMenuState() {
    const plugin = this.getSimpleUiPlugin()
    const enabled = this.isDevToolbarEnabled() && Boolean(plugin)
    const placement = plugin?.getToolbarPlacement() ?? 'right'
    const visible = plugin?.isToolbarVisible() ?? true
    const collapsed = plugin?.isToolbarCollapsed() ?? false
    const edgeOffset = plugin?.getToolbarEdgeOffset() ?? 8

    this.viewerToolbarPlacementButtons.forEach(button => {
      const isSelected = button.dataset.viewerToolbarPlacement === placement
      button.classList.toggle('is-selected', enabled && isSelected)
      button.disabled = !enabled
    })

    this.viewerToolbarVisibilityToggle.disabled = !enabled
    this.viewerToolbarVisibilityToggle.textContent = translateUiText(this.appLocale, visible
      ? 'Hide Toolbar'
      : 'Show Toolbar')

    this.viewerToolbarCollapseToggle.disabled = !enabled
    this.viewerToolbarCollapseToggle.textContent = translateUiText(this.appLocale, collapsed
      ? 'Expand Toolbar'
      : 'Collapse Toolbar')

    this.viewerToolbarEdgeOffsetInput.disabled = !enabled
    this.viewerToolbarEdgeOffsetInput.value = String(edgeOffset)

    this.toolbarLayoutSelect.disabled = !enabled
    if (enabled) {
      this.toolbarLayoutSelect.value = getCurrentDemoToolbarLayoutId()
    }

    this.viewerToolbarButton.textContent = translateUiText(this.appLocale, 'Toolbar')
  }

  private async applyToolbarLayout(presetId: string) {
    await this.initialize()

    const plugin = this.getSimpleUiPlugin()
    if (!plugin) {
      this.showMessage('Simple UI plugin is not loaded', 'error')
      return
    }

    applyDemoToolbarLayout(plugin, presetId, this.appLocale)
    if (presetId === 'default') {
      const presets = createDefaultToolbarPresetMap()
      plugin.setToolbarItems(this.getDefaultToolbarCatalog().map(item =>
        presets.has(item.id) ? { preset: item.id } : item
      ))
    }
    this.syncViewerToolbarMenuState()

    const label =
      getDemoToolbarLayouts(this.appLocale).find(layout => layout.id === presetId)?.label ??
      presetId
    this.showMessage(`Toolbar layout: ${label}`, 'success')
  }

  private updateDevToolbarLabels() {
    const enabled = this.isDevToolbarEnabled()

    this.viewerToolbarButton.disabled = !enabled
    if (!enabled) {
      this.closeViewerToolbarMenu()
      this.closeDockMenu()
    }

    this.devToolbar.classList.toggle('is-disabled', !enabled)
    this.syncViewerToolbarMenuState()
    this.syncDockMenuState()
  }

  private positionToolbarMenu(button: HTMLElement, menu: HTMLElement) {
    if (menu.parentElement !== document.body) {
      document.body.append(menu)
    }
    const buttonRect = button.getBoundingClientRect()
    const menuRect = menu.getBoundingClientRect()
    const viewportPadding = 8
    const left = Math.min(
      buttonRect.left,
      window.innerWidth - menuRect.width - viewportPadding
    )
    menu.style.top = `${buttonRect.bottom + 4}px`
    menu.style.left = `${Math.max(viewportPadding, left)}px`
    menu.style.maxHeight = `${Math.max(
      120,
      window.innerHeight - buttonRect.bottom - viewportPadding * 2
    )}px`
  }

  private getSimpleUiPlugin(): AcApSimpleUiPlugin | undefined {
    if (!this.isInitialized) return undefined
    return AcApDocManager.instance.pluginManager.getPlugin(
      SIMPLE_UI_PLUGIN_NAME
    ) as AcApSimpleUiPlugin | undefined
  }

  private getCustomToolbarItems(): AcExToolbarItemConfig[] {
    return [
      {
        id: 'highlight-auto',
        label: 'toolbar.highlightAuto',
        requiresDocument: true,
        disabled: () => !this.canToggleHighlightMode(),
        icon: () => {
          const icon = document.createElement('span')
          icon.append(createPhaseIcon(Zap))
          return icon
        },
        action: () => this.toggleHighlightMode(),
        toggle: {
          getValue: () => this.highlightMode === 'auto',
          on: { label: 'toolbar.highlightAutoOn' },
          off: { label: 'toolbar.highlightAutoOff' }
        }
      },
      {
        id: 'brush-highlight', label: 'toolbar.brush', requiresDocument: true,
        disabled: () => this.highlightMode !== 'auto',
        icon: () => {
          const icon = document.createElement('span')
          icon.append(createPhaseIcon(Brush))
          return icon
        },
        action: () => this.openBrushStyleDialog(),
        toggle: {
          getValue: () =>
            this.brushHighlightFeature?.isActive === true &&
            this.brushHighlightFeature.currentOperation === 'paint' &&
            this.brushHighlightFeature.currentPaintMode === 'standard',
          on: {},
          off: {}
        }
      },
      {
        id: 'brush-valve-toggle', label: 'toolbar.valveBrush', requiresDocument: true,
        disabled: () => this.highlightMode !== 'manual',
        icon: () => {
          const icon = document.createElement('span')
          icon.append(createPhaseIcon(ToggleRight))
          return icon
        },
        action: () => this.openBrushStyleDialog('valve-toggle'),
        toggle: {
          getValue: () =>
            this.brushHighlightFeature?.isEnabled === true &&
            this.brushHighlightFeature.currentOperation === 'paint' &&
            this.brushHighlightFeature.currentPaintMode === 'valve-toggle',
          on: {},
          off: {}
        }
      },
      {
        id: 'brush-erase', label: 'toolbar.eraser', requiresDocument: true,
        icon: () => {
          const icon = document.createElement('span')
          icon.append(createPhaseIcon(Eraser))
          return icon
        },
        action: () => this.brushHighlightFeature?.activate('erase'),
        toggle: {
          getValue: () =>
            this.brushHighlightFeature?.isActive === true &&
            this.brushHighlightFeature.currentOperation === 'erase',
          on: {},
          off: {}
        }
      },
      createAgentToolbarItem(this.appLocale)
    ]
  }

  private getDefaultToolbarCatalog(): AcExToolbarItem[] {
    const definitions = [...createDefaultToolbarPresetMap().values()]
    const childIds = new Set(definitions.flatMap(item => item.children?.map(child => child.id) ?? []))
    const roots = definitions.filter(item => !childIds.has(item.id))
    const custom = this.getCustomToolbarItems().filter((item): item is AcExToolbarItem => 'id' in item && Boolean(item.id) && item.type !== 'separator')
    roots.splice(roots.findIndex(item => item.id === 'layer') + 1, 0, ...custom)
    return roots
  }

  private openToolbarPreferences(): void {
    this.closeViewerToolbarMenu()
    this.closeDockMenu()
    this.toolbarPreferencesModal ??= new ToolbarPreferencesModal(
      () => this.appLocale,
      item => {
        const label = item.label ?? item.toggle?.on.label ?? item.toggle?.off.label ?? item.id
        return label.startsWith('toolbar.')
          ? AcApI18n.t(`simpleUi.${label}`, { fallback: label })
          : translateUiText(this.appLocale, label)
      },
      preferences => {
        saveToolbarPreferences(this.toolbarPreferenceUserId, preferences, localStorage)
        if (preferences.valveBrushScope !== this.toolbarPreferences.valveBrushScope &&
          this.brushHighlightFeature?.currentPaintMode === 'valve-toggle') {
          this.brushHighlightFeature.deactivate()
        }
        const hidesTools = !preferences.visible || preferences.hiddenIds.some(id => !this.toolbarPreferences.hiddenIds.includes(id))
        if (hidesTools && this.isInitialized) {
          this.brushHighlightFeature?.deactivate()
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }))
        }
        const phaseMoveChanged = preferences.phaseMoveEnabled !== this.toolbarPreferences.phaseMoveEnabled
        const phaseCopyChanged = preferences.phaseCopyMode !== this.toolbarPreferences.phaseCopyMode
        this.toolbarPreferences = preferences
        if (phaseMoveChanged || phaseCopyChanged) this.phasePanel?.render()
        this.applyUserToolbarPreferences()
      },
      mode => {
        const preferences = { ...this.toolbarPreferences, phaseCopyMode: mode }
        saveToolbarPreferences(this.toolbarPreferenceUserId, preferences, localStorage)
        this.toolbarPreferences = preferences
        this.phasePanel?.render()
      },
      () => this.phasePanel?.isCopyingPhase ?? false
    )
    this.toolbarPreferencesModal.open(
      this.toolbarPreferences,
      this.getSimpleUiPlugin()?.getAvailableToolbarItems() ?? this.getDefaultToolbarCatalog()
    )
  }

  private applyUserToolbarPreferences(): void {
    this.valveDebugFeature?.setEnabled(this.toolbarPreferences.valveDebugEnabled)
    this.valveDebugFeature?.setBrushDebugEnabled(this.toolbarPreferences.brushDebugEnabled)
    const plugin = this.getSimpleUiPlugin()
    if (!plugin) return
    this.applyingToolbarPreferences = true
    try {
      plugin.setHiddenToolbarItems([...this.toolbarPreferences.hiddenIds, 'export'])
      plugin.setToolbarPlacement(this.toolbarPreferences.placement)
      plugin.setToolbarEdgeOffset(this.toolbarPreferences.edgeOffset)
      plugin.setToolbarCollapsed(this.toolbarPreferences.collapsed)
      plugin.setToolbarVisible(this.toolbarPreferences.visible)
    } finally {
      this.applyingToolbarPreferences = false
    }
    this.syncViewerToolbarMenuState()
  }

  private handleToolbarStateChange(state: AcExToolbarState): void {
    if (this.applyingToolbarPreferences || !this.isInitialized) return
    this.toolbarPreferences = { ...this.toolbarPreferences, ...state }
    try {
      saveToolbarPreferences(this.toolbarPreferenceUserId, this.toolbarPreferences, localStorage)
    } catch {
      this.showMessage('功能配置保存失败，请重试。', 'error')
    }
    this.syncViewerToolbarMenuState()
  }

  private isDevToolbarEnabled(): boolean {
    return this.hasOpenedFile
  }

  private async initialize() {
    if (this.isInitialized) return

    try {
      applyUiTheme('light', this.viewerPane)
      AcApSettingManager.instance.set('isShowCommandLine', false)

      const [dwgParser, dxfParser] = await Promise.all([
        preloadDrawingParser('drawing.dwg'),
        preloadDrawingParser('drawing.dxf')
      ])
      AcApDocManager.createInstance({
        container: this.container,
        busyIndicatorHost: this.container,
        autoResize: true,
        baseUrl: './',
        commandAliases: EXAMPLE_COMMAND_ALIASES,
        openDocumentDefaults: {
          minimumChunkSize: 1000,
          progressiveRendering: true,
          mode: AcEdOpenMode.Write,
          openViewMode: AcApOpenViewMode.Saved,
          sysVars: {
            lwdisplay: false
          }
        },
        webworkerFileUrls: {
          mtextRender: './workers/mtext-renderer-worker.js',
          dxfParser,
          dwgParser
        },
        htmlViewerRuntimeUrl: './viewer-runtime.iife.js'
      })

      registerLazyPlugins()

      await registerSimpleUiPlugin(AcApDocManager.instance.pluginManager, {
        host: this.viewerPane,
        dockPanel: {
          defaultOpen: false,
          defaultHeight: 240,
          defaultWidth: 280
        },
        toolbar: {
          placement: this.toolbarPreferences.placement,
          items: 'default',
          appendItems: this.getCustomToolbarItems(),
          appendItemsAfter: 'layer',
          collapsible: true,
          defaultCollapsed: this.toolbarPreferences.collapsed,
          edgeOffset: this.toolbarPreferences.edgeOffset,
          onStateChange: state => this.handleToolbarStateChange(state)
        }
      })

      const plugin = AcApDocManager.instance.pluginManager.getPlugin(
        SIMPLE_UI_PLUGIN_NAME
      ) as AcApSimpleUiPlugin
      injectUiReferenceThemeStyles()
      setupAgentIntegration(plugin)
      await this.loadProcessAssistantWorkspace()
      this.setupPhaseWorkspace()
      this.setupValveDebugFeature()
      this.setupBrushHighlightFeature()

      AcApDocManager.instance.events.documentActivated.addEventListener(
        args => {
          document.title = args.doc.docTitle
          this.onFileOpened()
          this.syncAppToolbarContext()
          if (!this.applyPendingPhaseState()) {
            this.invalidateLoadedPhaseBinding()
          }
          this.finishLoadingState()
          this.updateDevToolbarLabels()
        }
      )

      AcApDocManager.instance.events.documentToBeOpened.addEventListener(() => {
        this.setLoadingState(true)
      })
      AcApDocManager.instance.curView.editor.events.commandEnded.addEventListener(() => {
        queueMicrotask(() => {
          if (!this.isLoadingFile && !this.pendingPhase) this.captureLoadedPhaseState()
        })
      })

      this.isInitialized = true
      this.applyUserToolbarPreferences()
      this.updateDevToolbarLabels()
      document.body.classList.remove('app-booting')
      await this.restoreActiveWorkspacePhase()
    } catch (error) {
      log.error('Failed to initialize CAD viewer:', error)
      this.showMessage('Failed to initialize CAD viewer', 'error')
      throw error
    } finally {
      document.body.classList.remove('app-booting')
    }
  }

  private async loadProcessAssistantWorkspace(): Promise<void> {
    try {
      const config = getProcessAssistantConfig()
      const projects = await this.projectRepository.list()
      const storedProjectId = Number(
        localStorage.getItem(ACTIVE_PROJECT_STORAGE_KEY)
      )
      const project =
        projects.find(item => item.id === storedProjectId) ??
        projects.find(item => item.id === config.projectId) ??
        projects[0]
      if (!project) {
        this.clearProjectWorkspace()
        this.showMessage('后台没有可用的 Project', 'info')
        return
      }
      await this.loadProjectWorkspace(project)
      this.showMessage('已加载后台 Process 数据', 'success')
    } catch (error) {
      log.error('Failed to load ProcessAssistant workspace:', error)
      this.showMessage('后台 API 不可用，未加载本地测试数据', 'error')
    }
  }

  private async switchProject(project: ProjectRecord): Promise<void> {
    try {
      if (project.id === this.activeProjectId) {
        const shouldReloadActiveWorkspace =
          this.phaseRepository !== undefined &&
          (!this.activeProject ||
            this.activeProject.name !== project.name ||
            this.activeProject.description !== project.description ||
            !areEqualNumberSets(this.activeProject.fileIds, project.fileIds))
        if (shouldReloadActiveWorkspace) {
          const loaded = await this.loadProjectWorkspace(project)
          if (!loaded) return
          await this.prepareProjectForPhaseSelection()
          this.syncAppToolbarContext()
          return
        }
        this.activeProject = project
        this.projectManagementButton.title = project.name
        this.phasePanel?.render()
        await this.prepareProjectForPhaseSelection()
        this.syncAppToolbarContext()
        return
      }
      const loaded = await this.loadProjectWorkspace(project)
      if (!loaded) return
      await this.prepareProjectForPhaseSelection()
      this.showMessage(`已切换到 Project：${project.name}`, 'success')
    } catch (error) {
      log.error('Failed to switch Project:', error)
      this.showMessage('切换 Project 失败', 'error')
      throw error
    }
  }

  private async loadProjectWorkspace(
    project: ProjectRecord,
    restorePhase = false
  ): Promise<boolean> {
    return this.workspaceLoading.run(
      translate(this.appLocale, 'loadingProject'),
      () => this.loadProjectWorkspaceData(project, restorePhase)
    )
  }

  private async loadProjectWorkspaceData(
    project: ProjectRecord,
    restorePhase: boolean
  ): Promise<boolean> {
    const token = ++this.projectLoadToken
    const projectDetails = await this.projectRepository.get(project.id)
    if (token !== this.projectLoadToken) return false
    const config = getProcessAssistantConfig()
    const repository = new PhaseWorkspaceRepository({
      baseUrl: config.baseUrl,
      projectId: projectDetails.id,
      projectConfigure: projectDetails.configure,
      getPresentationProfile: () => this.phaseStore.snapshot().presentationProfile,
      files: this.processAssistantFileApi,
      procedures: this.processAssistantProcedureApi,
      operations: this.processAssistantOperationApi,
      phases: this.processAssistantPhaseApi
    })
    const workspace = await repository.load()
    if (token !== this.projectLoadToken) return false
    this.cancelAllBackendPhaseSaves()
    this.invalidateLoadedPhaseBinding()
    const presentationProfile = this.getOrCreateProjectPresentationProfile(
      projectDetails.id,
      workspace.presentationProfile
    )
    this.phaseRepository = repository
    if (this.activeProjectId !== projectDetails.id) this.deviceStateWarningNotifications.clear()
    this.phaseSaveState.reset([])
    this.phaseSaveTasks.clear()
    this.presentationSaveTask = undefined
    this.phaseSaveState.acceptStyles(toPersistedPresentationProfile(workspace.presentationProfile))
    this.replaceBackendWorkspace(workspace, presentationProfile)
    this.activeProject = projectDetails
    this.activeProjectId = projectDetails.id
    localStorage.setItem(ACTIVE_PROJECT_STORAGE_KEY, String(projectDetails.id))
    this.projectManagementButton.title = projectDetails.name
    this.phasePanel?.render()
    this.syncPhaseContextBar()
    if (restorePhase && this.isInitialized) {
      await this.restoreActiveWorkspacePhase()
    }
    return true
  }

  private async prepareProjectForPhaseSelection(): Promise<void> {
    const state = this.phaseStore.snapshot()
    const { process, sequence, phase } = resolveWorkspacePhase(state)
    if (process && sequence && phase) {
      await this.activateWorkspacePhase(
        process.id,
        sequence.id,
        phase.id,
        false
      )
      return
    }
    if (process && sequence) {
      this.phaseStore.activate(process.id, sequence.id, undefined)
      this.phaseStore.persist()
    }
    this.phasePanel?.render()
    this.syncPhaseContextBar()
    this.showEmptyWorkspaceDrawing()
  }

  private showEmptyWorkspaceDrawing(): void {
    this.invalidateLoadedPhaseBinding()
    this.resetPhaseRuntimeState()
    this.clearPhaseTextNotes()
    AcApDocManager.instance.clearDrawingDisplay()
    this.hasOpenedFile = false
    this.finishLoadingState()
    this.syncAppToolbarContext()
    this.updateDevToolbarLabels()
    document.title = 'CAD Viewer'
  }

  private async handleDeletedProject(projectId: number): Promise<void> {
    if (projectId !== this.activeProjectId) return
    const replacement = (await this.projectRepository.list())[0]
    if (replacement) {
      const loaded = await this.loadProjectWorkspace(replacement)
      if (!loaded) return
      await this.prepareProjectForPhaseSelection()
      return
    }
    this.clearProjectWorkspace()
  }

  private clearProjectWorkspace(): void {
    this.projectLoadToken++
    this.cancelAllBackendPhaseSaves()
    this.invalidateLoadedPhaseBinding()
    this.phaseRepository = undefined
    this.deviceStateWarningNotifications.clear()
    this.phaseSaveState.reset([])
    this.phaseSaveTasks.clear()
    this.presentationSaveTask = undefined
    this.phaseStore = new PhaseWorkspaceStore()
    this.activeProject = undefined
    this.activeProjectId = undefined
    localStorage.removeItem(ACTIVE_PROJECT_STORAGE_KEY)
    this.projectManagementButton.removeAttribute('title')
    this.phasePanel?.render()
    this.syncPhaseContextBar()
  }

  private cancelAllBackendPhaseSaves(): void {
    for (const timer of this.backendPhaseSaveTimers.values()) {
      window.clearTimeout(timer)
    }
    this.backendPhaseSaveTimers.clear()
  }

  private setupPhaseWorkspace() {
    injectPhaseWorkspaceStyles()
    this.phasePanel = new PhaseWorkspacePanel(
      () => this.phaseStore.snapshot(),
      {
        createProcess: name => {
          void this.createBackendProcess(name)
        },
        deleteProcess: processId => this.deleteWorkspaceProcess(processId),
        createSequence: request => {
          void this.createWorkspaceSequence(request)
        },
        copySequence: request => {
          void this.copyWorkspaceSequence(request)
        },
        renameSequence: (processId, sequenceId, name) => {
          if (this.phaseRepository) {
            void this.renameBackendSequence(processId, sequenceId, name)
            return
          }
          this.phaseStore.renameSequence(processId, sequenceId, name)
          this.phaseStore.persist()
          this.phasePanel?.render()
          this.syncPhaseContextBar()
        },
        deleteSequence: (processId, sequenceId) =>
          this.deleteWorkspaceSequence(processId, sequenceId),
        reorderSequence: (processId, sequenceId, targetIndex) => {
          if (this.phaseRepository) {
            void this.reorderBackendSequence(processId, sequenceId, targetIndex)
            return
          }
          this.phaseStore.reorderSequence(processId, sequenceId, targetIndex)
          this.phaseStore.persist()
          this.phasePanel?.render()
          this.syncPhaseContextBar()
        },
        activateSequence: (processId, sequenceId) =>
          this.activateWorkspaceSequence(processId, sequenceId),
        createPhase: request => this.createWorkspacePhase(request),
        copyPhase: request => this.copyWorkspacePhase(request),
        associateDrawing: request => this.associateWorkspaceDrawing(request),
        activateProcess: processId => this.activateWorkspaceProcess(processId),
        activatePhase: (processId, sequenceId, phaseId) =>
          this.activateWorkspacePhase(processId, sequenceId, phaseId, false),
        reorderPhase: (processId, sequenceId, phaseId, targetIndex) => {
          if (this.phaseRepository) {
            void this.reorderBackendPhase(
              processId,
              sequenceId,
              phaseId,
              targetIndex
            )
            return
          }
          this.phaseStore.reorderPhase(
            processId,
            sequenceId,
            phaseId,
            targetIndex
          )
          this.phaseStore.persist()
          this.syncPhaseContextBar()
        },
        renamePhase: (processId, sequenceId, phaseId, name) => {
          if (this.phaseRepository) {
            void this.renameBackendPhase(processId, sequenceId, phaseId, name)
            return
          }
          this.phaseStore.renamePhase(processId, sequenceId, phaseId, name)
          this.phaseStore.persist()
          this.phasePanel?.render()
          this.syncPhaseContextBar()
          const isLoaded =
            this.loadedPhase?.processId === processId &&
            this.loadedPhase.sequenceId === sequenceId &&
            this.loadedPhase.phaseId === phaseId
          if (isLoaded) {
            const phase = this.phaseStore
              .snapshot()
              .processes.find(process => process.id === processId)
              ?.sequences.find(item => item.id === sequenceId)
              ?.phases.find(item => item.id === phaseId)
            if (phase) {
              document.title = `${phase.drawing.kind === 'assigned'
                ? phase.drawing.displayName
                : '未关联图纸'
                } · ${phase.name}`
            }
          }
        },
        deletePhase: (processId, sequenceId, phaseId) =>
          this.deleteWorkspacePhase(processId, sequenceId, phaseId),
        renameDrawing: (processId, sequenceId, phaseId, name) => {
          if (this.phaseRepository) {
            void this.renameBackendDrawing(processId, sequenceId, phaseId, name)
            return
          }
          this.phaseStore.renameDrawing(processId, sequenceId, phaseId, name)
          this.phaseStore.persist()
          const isLoaded =
            this.loadedPhase?.processId === processId &&
            this.loadedPhase.sequenceId === sequenceId &&
            this.loadedPhase.phaseId === phaseId
          if (isLoaded) document.title = name
        }
      },
      () => this.appLocale,
      () => this.activeProject?.fileIds ?? [],
      {
        getTanks: () => this.tankOptions,
        locateTank: tankId => {
          const tank = this.tankOptions.find(option => option.id === tankId)
          const located = Boolean(tank && this.tankLocator.start(tank.handleKey))
          if (!located) this.showMessage('无法定位所选 Vessel', 'error')
          return located
        },
        stopLocatingTank: () => this.tankLocator.stop(),
        assignPhaseTank: (processId, sequenceId, phaseId, tankId) =>
          this.assignWorkspacePhaseTank(processId, sequenceId, phaseId, tankId)
      },
      () => this.toolbarPreferences.phaseMoveEnabled,
      () => this.toolbarPreferences.phaseCopyMode
    )
    const mount = document.getElementById('phaseWorkspaceMount')
    if (!mount) throw new Error('Phase workspace mount was not found')
    mount.replaceChildren(this.phasePanel.element)
    const styleButton = document.getElementById(
      'phaseHighlightStyleButton'
    ) as HTMLButtonElement | null
    if (!styleButton) throw new Error('Highlight style button was not found')
    styleButton.replaceChildren(createPhaseIcon(Palette))
    styleButton.addEventListener('click', () => {
      this.openHighlightStyleDialog()
    })
    const sidebar = document.querySelector<HTMLElement>('.phase-sidebar')
    const resizeHandle = document.getElementById('phaseSidebarResizeHandle')
    const compactToggle = document.getElementById(
      'phaseSidebarToggleButton'
    ) as HTMLButtonElement | null
    const compactScrim = document.getElementById('phaseSidebarScrim')
    if (!sidebar || !resizeHandle || !compactToggle || !compactScrim) {
      throw new Error('Phase sidebar resize controls were not found')
    }
    setupPhaseSidebarResize(sidebar, resizeHandle)
    setupCompactPhaseSidebar(
      sidebar,
      compactToggle,
      compactScrim,
      ML_UI_COMPACT_MAX_WIDTH
    )
    this.setupPhaseContextBar()
    this.syncPhaseContextBar()
  }

  private async assignWorkspacePhaseTank(
    processId: string,
    sequenceId: string,
    phaseId: string,
    tankId?: string
  ) {
    const store = this.phaseStore
    const repository = this.phaseRepository
    try {
      if (tankId && !this.tankOptions.some(tank => tank.id === tankId)) {
        throw new Error('Vessel was not found')
      }
      this.captureLoadedPhaseState()
      const sequence = store.snapshot().processes.find(process => process.id === processId)
        ?.sequences.find(item => item.id === sequenceId)
      const index = sequence?.phases.findIndex(phase => phase.id === phaseId) ?? -1
      const phase = sequence?.phases[index]
      if (!phase) throw new Error('Phase was not found')
      store.assignPhaseTank(processId, sequenceId, phaseId, tankId)
      store.persist()
      this.syncPhaseContextBar()
      if (repository) {
        this.cancelBackendPhaseSave(phaseId)
        await this.saveBackendPhase(processId, sequenceId, phaseId)
      }
    } catch (error) {
      log.error('Failed to assign Phase Vessel / 阶段 Vessel 归属保存失败：', error)
      this.showMessage('Vessel 归属保存失败', 'error')
    } finally {
      this.phasePanel?.render()
      this.syncPhaseContextBar()
    }
  }

  private setupValveDebugFeature() {
    const panelHost = document.querySelector<HTMLElement>('.app-shell')
    if (!panelHost) throw new Error('App shell was not found')

    this.valveDebugFeature = createValveDebugFeature({
      enabled: this.toolbarPreferences.valveDebugEnabled,
      brushDebugEnabled: this.toolbarPreferences.brushDebugEnabled,
      canChangeState: () => this.highlightMode === 'auto' &&
        !this.workspaceLoading.active && !this.isLoadingFile && !this.pendingPhase,
      panelHost,
      graphDocument: flowConnectionDocument,
      getView: () => {
        const view = AcApDocManager.instance.curView
        return view ? (view as unknown as ValveDebugView) : undefined
      },
      resolveObjectId: handleKey => this.resolveObjectIdByHandleKey(handleKey),
      resolveHandleKeys: objectId => handleKeysFromObjectId(objectId),
      isBrushProtectedObject: objectId =>
        this.highlightMode === 'auto' &&
        this.isBrushProtectedObject(objectId, this.getActivePresentationProfile()),
      describeBrushEntity: objectId => {
        const entity = AcApDocManager.instance.curDocument
          .database.tables.blockTable.getEntityById(objectId)
        return {
          handleKey: this.getManualHighlightHandleKey(objectId),
          entityType: entity?.dxfTypeName,
          layer: entity?.layer
        }
      },
      createOverlay: (objectIds, kind) =>
        this.createValveDebugOverlay(objectIds, kind),
      zoomToObject: objectId => this.zoomToValveDebugObject(objectId),
      getLabels: locale => defaultValveDebugLabels(locale),
      getLocale: () => this.appLocale as ValveDebugLocale,
      resolveConfiguredDeviceKey: handleKey =>
        this.getConfiguredDeviceMatch(handleKey)?.handleKey,
      getConfiguredStates: handleKey =>
        this.getConfiguredDeviceMatch(handleKey)?.device.states ?? [],
      getConfiguredStateKey: handleKey => {
        const ownerId = this.resolveObjectIdByHandleKey(handleKey)
        return ownerId ? this.valveDeviceStates.get(ownerId)?.stateKey : undefined
      },
      getConfiguredUtilityId: handleKey => {
        const ownerId = this.resolveObjectIdByHandleKey(handleKey)
        return ownerId ? this.openHighlightPaths.get(ownerId)?.highlightStyleRefId : undefined
      },
      getFlowRuntime: () => this.getDeviceFlowRuntime(),
      getUtilities: () => this.getActivePresentationProfile().utilities,
      requestConfiguredStateChange: (handleKey, state, utilityId) =>
        this.applyConfiguredValveState(handleKey, state, utilityId),
      renderPathOverlay: false
    })
    this.valveDebugFeature.attach()
  }

  private setupBrushHighlightFeature() {
    this.brushHighlightFeature = new BrushHighlightFeature({
      getView: () => this.workspaceLoading.active || this.isLoadingFile || this.pendingPhase
        ? undefined
        : AcApDocManager.instance.curView,
      setOperationCursor: (view, operation) => {
        view.canvas.style.cursor = this.createBrushCursor(operation)
      },
      onActiveChanged: () => this.getSimpleUiPlugin()?.refreshToolbar(),
      isStandardBrushEnabled: () => this.highlightMode === 'auto',
      isValveBrushEnabled: () => this.highlightMode === 'manual',
      getValveBrushScope: () => this.toolbarPreferences.valveBrushScope,
      onStrokeStarted: operation => {
        this.manualCorrections.beginStroke()
        this.brushStrokeStyleRefId = operation === 'paint'
          ? this.resolveBrushStyleRefId()
          : undefined
        this.syncManualCorrectionControls()
        this.getSimpleUiPlugin()?.refreshToolbar()
      },
      onStrokeEnded: () => {
        this.brushStrokeStyleRefId = undefined
        this.manualHighlightRender.flush()
        if (this.manualCorrections.endStroke()) this.captureLoadedPhaseState()
        this.syncManualCorrectionControls()
        this.getSimpleUiPlugin()?.refreshToolbar()
      },
      shouldToggleEntity: objectId =>
        this.highlightMode === 'manual' &&
        handleKeysFromObjectId(objectId).some(handleKey => flowGraphIndex.valveKeys.has(handleKey)),
      isEntityHighlighted: objectId =>
        this.resolveHighlightLayersForObjectId(objectId, this.getActivePresentationProfile())
          .some(layer => layer.style.source !== 'invalid-device-state' &&
            layer.style.source !== 'diagnostic' && layer.style.visible && layer.style.opacity > 0),
      onEntitiesChanged: (operation, objectIds) => {
        this.handleBrushEntitiesChanged(operation, objectIds)
      }
    })
    this.brushHighlightFeature.attach()
  }

  private openBrushStyleDialog(paintMode: BrushPaintMode = 'standard') {
    if (paintMode === 'standard' && this.highlightMode !== 'auto') return
    if (paintMode === 'valve-toggle' && this.highlightMode !== 'manual') return
    if (this.brushHighlightFeature?.isEnabled) {
      if (this.brushHighlightFeature.currentOperation === 'paint' &&
        this.brushHighlightFeature.currentPaintMode === paintMode) {
        this.brushHighlightFeature.deactivate()
        return
      }
      this.brushHighlightFeature.deactivate()
    }
    const profile = this.getActivePresentationProfile()
    document.querySelector('.style-source-modal')?.remove()
    const dialog = new StyleSourceDialog({
      mode: 'brush',
      highlightMode: this.highlightMode,
      toggleValves: paintMode === 'valve-toggle',
      profile,
      initialValue:
        this.brushStyleSelection ?? this.loadBrushStyleSelection(profile),
      getLocale: () => this.appLocale,
      onApply: selection => {
        this.brushStyleSelection = selection
        localStorage.setItem(BRUSH_STYLE_STORAGE_KEY, JSON.stringify(selection))
        if (paintMode === 'valve-toggle' || this.resolveBrushStyleRefId()) {
          this.brushHighlightFeature?.activate('paint', paintMode)
        }
      },
      onClose: () => undefined
    })
    dialog.open()
  }

  private loadBrushStyleSelection(
    profile: PresentationProfile
  ): StyleSourceSelection {
    try {
      const stored = JSON.parse(
        localStorage.getItem(BRUSH_STYLE_STORAGE_KEY) ?? 'null'
      ) as Partial<StyleSourceSelection> | null
      if (
        stored?.kind === 'device-state' &&
        'deviceId' in stored &&
        'stateId' in stored &&
        typeof stored.deviceId === 'string' &&
        typeof stored.stateId === 'string'
      ) {
        const style = resolveDevicePresetStyle(
          profile,
          stored.deviceId,
          stored.stateId
        )
        if (style) {
          return {
            kind: 'device-state',
            deviceId: stored.deviceId,
            stateId: stored.stateId,
            utilityId: profile.utilities
              .filter(utility => utility.enabled)
              .sort((left, right) => left.order - right.order)[0]?.id
          }
        }
      }
      if (stored?.kind === 'utility' && 'utilityId' in stored) {
        const firstDevice = profile.devices
          .filter(device => device.states.some(state => state.enabled))
          .sort((left, right) => left.order - right.order)[0]
        return {
          kind: 'utility',
          utilityId:
            typeof stored.utilityId === 'string'
              ? stored.utilityId
              : undefined,
          deviceId:
            typeof stored.deviceId === 'string'
              ? stored.deviceId
              : firstDevice?.id,
          stateId:
            typeof stored.stateId === 'string'
              ? stored.stateId
              : firstDevice?.states
                .filter(state => state.enabled)
                .sort((left, right) => left.order - right.order)[0]?.id
        }
      }
    } catch {
      localStorage.removeItem(BRUSH_STYLE_STORAGE_KEY)
    }
    return {
      kind: 'utility',
      utilityId: profile.utilities
        .filter(utility => utility.enabled)
        .sort((left, right) => left.order - right.order)[0]?.id
    }
  }

  private createBrushCursor(operation: BrushOperation) {
    const icon = createPhaseIcon(operation === 'paint' ? Brush : Eraser)
    icon.setAttribute('width', '24')
    icon.setAttribute('height', '24')
    icon.setAttribute('stroke', '#17262b')
    const svg = icon.outerHTML.replace(/currentColor/g, '#17262b')
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 12 12, crosshair`
  }

  private resolveBrushStyleRefId(): string | undefined {
    const profile = this.getActivePresentationProfile()
    const selection =
      this.brushStyleSelection ?? this.loadBrushStyleSelection(profile)
    if (selection.kind === 'device-state') {
      const style = resolveDevicePresetStyle(
        profile, selection.deviceId ?? '', selection.stateId ?? ''
      )
      if (style) return selection.stateId
      this.showMessage(
        translateUiText(this.appLocale, '画笔样式已失效，已使用默认流路样式'),
        'warning'
      )
      return profile.utilities.find(item => item.enabled)?.id
    }
    const utility = profile.utilities.find(
      item => item.id === selection.utilityId && item.enabled
    )
    if (selection.utilityId && !utility) {
      this.showMessage(
        translateUiText(this.appLocale, '画笔样式已失效，已使用默认流路样式'),
        'warning'
      )
    }
    return utility?.id ?? profile.utilities.find(item => item.enabled)?.id
  }

  private handleBrushEntitiesChanged(
    operation: BrushOperation,
    objectIds: readonly AcDbObjectId[]
  ) {
    this.valveDebugFeature?.recordBrushEntities(operation, objectIds)
    const profile = this.getActivePresentationProfile()
    const styleRefId = operation === 'paint'
      ? this.brushStrokeStyleRefId ?? this.resolveBrushStyleRefId()
      : undefined
    let missingValveStyle = false
    const hits = objectIds.flatMap(objectId => {
      if (this.highlightMode === 'auto' &&
        this.isBrushProtectedObject(objectId, profile)) return []
      const handleKey = this.getManualHighlightHandleKey(objectId)
      if (!handleKey) {
        log.warn('[ManualHighlight] Object has no persistent handle:', objectId)
        return []
      }
      const manualDevice = operation === 'paint'
        ? handleKeysFromObjectId(objectId)
          .map(key => this.getConfiguredDeviceMatch(key, profile)?.device)
          .find(device => device !== undefined)
        : undefined
      let entityStyleRefId = styleRefId
      let manualDeviceState: Pick<DeviceState, 'stateKey' | 'deviceType'> | undefined
      if (operation === 'paint') {
        const valveKey = handleKeysFromObjectId(objectId).find(key => flowGraphIndex.valveKeys.has(key))
        if (valveKey) {
          const ownerId = this.resolveObjectIdByHandleKey(valveKey)
          const currentState = ownerId ? this.valveDeviceStates.get(ownerId) : undefined
          entityStyleRefId = resolveValveBrushStyleRefId(
            this.getConfiguredDeviceMatch(valveKey, profile)?.device,
            currentState
          )
          if (!entityStyleRefId) missingValveStyle = true
        }
        if (!entityStyleRefId) return []
        if (manualDevice) {
          manualDeviceState = resolveManualHighlightDeviceState(manualDevice, entityStyleRefId) ??
            { stateKey: 'OPEN', deviceType: manualDevice.name }
        }
      }
      const savedDeviceState = this.valveDeviceStates.get(objectId)
      const deviceStyle = operation === 'erase' && this.highlightMode === 'manual' && savedDeviceState
        ? resolveEntityPresentation(profile, {
          deviceState: this.getDeviceStatePresentationContext(savedDeviceState, profile)
        })
        : undefined
      return [{
        handleKey,
        highlightStyleRefId: entityStyleRefId,
        deviceState: manualDeviceState,
        hasDeviceState: savedDeviceState !== undefined,
        hasDeviceHighlight: deviceStyle?.source === 'device' &&
          deviceStyle.visible && deviceStyle.opacity > 0,
        hasAutomaticFlow: this.getAutomaticFlowPathsForObject(objectId).some(flowPath => {
          const style = resolveEntityPresentation(profile, { flowPath })
          return style.visible && style.opacity > 0
        })
      }]
    })
    if (missingValveStyle) {
      this.showMessage(translateUiText(this.appLocale, '阀门未配置可用的设备高亮样式，已跳过'), 'warning')
    }
    let changed = false
    if (operation === 'paint') {
      hits.forEach(hit => {
        if (this.manualCorrections.paint([hit.handleKey], hit.highlightStyleRefId!, hit.deviceState)) changed = true
      })
    } else {
      changed = this.manualCorrections.erase(hits)
    }
    if (!changed) return
    this.manualHighlightRender.schedule(objectIds)
  }

  private getManualHighlightHandleKey(objectId: AcDbObjectId) {
    return normalizeFlowHandle(this.getHighlightHandleKeys([objectId])[0])
  }

  private isBrushProtectedObject(objectId: AcDbObjectId, profile: PresentationProfile) {
    return handleKeysFromObjectId(objectId).some(handleKey =>
      this.getConfiguredDeviceMatch(handleKey, profile) !== undefined
    )
  }

  private getAutomaticFlowPathsForObject(objectId: AcDbObjectId) {
    const paths: FlowPathStatus[] = []
    this.openHighlightGroups.forEach((group, ownerId) => {
      if (!group.has(objectId)) return
      const path = this.openHighlightPaths.get(ownerId)
      if (path) paths.push(path)
    })
    return paths
  }

  private clearManualBrushState() {
    this.brushHighlightFeature?.suspend()
    this.manualHighlightRender.cancel()
    this.manualCorrections.restore()
    this.manualCorrectionScope++
    this.syncManualCorrectionControls()
  }

  private changeManualCorrectionHistory(operation: 'undo' | 'redo') {
    if (!this.canEditManualCorrections()) return
    const changed = operation === 'undo'
      ? this.manualCorrections.undo()
      : this.manualCorrections.redo()
    if (!changed) return
    this.manualHighlightRender.cancel()
    this.syncOpenHighlightRoots()
    this.captureLoadedPhaseState()
    this.syncManualCorrectionControls()
  }

  private clearManualCorrections() {
    if (!this.canEditManualCorrections()) return
    this.brushHighlightFeature?.deactivate()
    this.manualHighlightRender.cancel()
    this.manualCorrections.clear()
    this.manualCorrectionScope++
    this.syncOpenHighlightRoots()
    this.captureLoadedPhaseState()
    this.syncManualCorrectionControls()
  }

  private canEditManualCorrections() {
    return this.hasOpenedFile && !this.workspaceLoading.active && !this.isLoadingFile &&
      !this.pendingPhase && !this.brushHighlightFeature?.isDrawing &&
      (!this.activeProject || this.loadedPhase !== undefined)
  }

  private toggleHighlightMode() {
    if (!this.canToggleHighlightMode()) {
      this.showMessage('当前无法切换高亮模式', 'warning')
      return
    }
    this.brushHighlightFeature?.deactivate()
    this.manualHighlightRender.flush()
    this.highlightMode = this.highlightMode === 'auto' ? 'manual' : 'auto'
    this.manualCorrectionScope++
    this.valveDebugFeature?.refreshFlowState({ recompute: this.highlightMode === 'auto' })
    this.syncManualCorrectionControls()
    this.getSimpleUiPlugin()?.refreshToolbar()
  }

  private canToggleHighlightMode() {
    return !this.workspaceLoading.active && !this.isLoadingFile &&
      !this.pendingPhase && !this.brushHighlightFeature?.isDrawing
  }

  private syncManualCorrectionControls() {
    this.manualCorrectionControls?.update({
      scopeKey: `${this.projectLoadToken}:${this.phaseActivationToken}:${this.manualCorrectionScope}`,
      enabled: this.canEditManualCorrections(),
      additions: this.manualCorrections.additionCount,
      exclusions: this.manualCorrections.exclusionCount,
      canUndo: this.manualCorrections.canUndo,
      canRedo: this.manualCorrections.canRedo
    })
  }

  private createValveDebugOverlay(
    objectIds: readonly AcDbObjectId[],
    kind: 'path' | 'locator'
  ): ValveDebugOverlay | null {
    const view = AcApDocManager.instance.curView
    const layout = view?.cadScene.activeLayout
    if (!view || !layout || objectIds.length === 0) return null

    const root = layout.createEntityPreviewRoot([...new Set(objectIds)], {
      missingEntity: 'skip'
    }) as PreviewRoot | null
    if (!root) return null

    const style: ResolvedEntityPresentation =
      kind === 'path'
        ? {
          key: 'valve-debug-path',
          color: CONNECTED_FLOW_STYLE.color,
          lineWidthPx: CONNECTED_FLOW_STYLE.lineWidthPx,
          opacity: CONNECTED_FLOW_STYLE.opacity,
          visible: true,
          source: 'flow'
        }
        : {
          key: 'valve-debug-locator',
          color: 0x00bcd4,
          lineWidthPx: 5,
          opacity: 1,
          visible: true,
          source: 'flow'
        }

    if (kind === 'locator' && objectIds.length === 1) {
      const frame = this.createHighlightBoundsFrame(objectIds[0], style)
      if (frame) root.add(frame)
    }
    root.name = kind === 'path' ? 'ValveDebugPathHighlight' : 'ValveDebugLocator'
    upgradePreviewWideLines(root, style, view.width, view.height)
    this.phasePresentationController.apply(
      root as unknown as Parameters<PhasePresentationController['apply']>[0],
      style,
      // Manual brush highlights render at 20000; locators must stay above them.
      kind === 'locator' ? 30000 : undefined
    )
      ; (layout.internalObject as LayoutObjectHost).add(root)
    view.isDirty = true

    return {
      dispose: () => {
        root.removeFromParent()
        this.disposePreviewRoot(root)
        view.isDirty = true
      },
      setVisible: visible => {
        root.visible = visible
        view.isDirty = true
      }
    }
  }

  private zoomToValveDebugObject(objectId: AcDbObjectId) {
    const view = AcApDocManager.instance.curView
    const box = view?.cadScene.computeEntityPreviewBounds2d([objectId], 1.6)
    if (!view || !box) return false
    view.zoomTo(box, 1)
    view.isDirty = true
    return true
  }

  private async createBackendProcess(name: string): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) {
      this.showMessage('后台 API 尚未初始化，无法创建 Process', 'error')
      return
    }
    try {
      const processId = await repository.createProcess(name)
      const workspace = await repository.load()
      this.replaceBackendWorkspace(
        workspace,
        this.getProjectPresentationProfile()
      )
      this.phaseStore.activate(String(processId))
      this.phasePanel?.render()
      this.syncPhaseContextBar()
      this.showMessage('Process 已保存到后台', 'success')
    } catch (error) {
      log.error('Failed to create backend Process:', error)
      this.showMessage('Process 保存失败', 'error')
    }
  }

  private setupPhaseContextBar() {
    const processSelect = document.getElementById(
      'phaseContextProcess'
    ) as HTMLSelectElement | null
    const sequenceSelect = document.getElementById(
      'phaseContextSequence'
    ) as HTMLSelectElement | null
    const phaseSelect = document.getElementById(
      'phaseContextPhase'
    ) as HTMLSelectElement | null
    const saveButton = document.getElementById(
      'phaseContextSave'
    ) as HTMLButtonElement | null
    const importButton = document.getElementById(
      'phaseConfigImport'
    ) as HTMLButtonElement | null
    const correctionHost = document.getElementById('manualCorrectionControls')
    if (
      !processSelect ||
      !sequenceSelect ||
      !phaseSelect ||
      !saveButton ||
      !importButton ||
      !correctionHost
    ) {
      throw new Error('Phase context controls were not found')
    }
    this.manualCorrectionControls = new ManualCorrectionControls({
      getLocale: () => this.appLocale,
      undo: () => this.changeManualCorrectionHistory('undo'),
      redo: () => this.changeManualCorrectionHistory('redo'),
      clear: () => this.clearManualCorrections()
    })
    correctionHost.replaceChildren(this.manualCorrectionControls.element)
    this.syncManualCorrectionControls()
    importButton.prepend(createPhaseIcon(FileUp))
    importButton.addEventListener('click', async () => {
      if (this.activeProjectId === undefined) {
        this.showMessage(translate(this.appLocale, 'noProjectSelected'), 'error')
        return
      }
      const projectId = this.activeProjectId
      const files = await this.phaseConfigImportModal.open(
        this.getPhaseConfigImportLabels(),
        async (selectedFiles, skillName) => {
          await this.processAssistantGeneralApi.runAndWait({
            files: selectedFiles,
            projectId,
            name: selectedFiles.map(file => file.name).join(', '),
            skillName
          })
          if (this.activeProjectId === projectId && this.activeProject) {
            await this.loadProjectWorkspace(this.activeProject, true)
          }
        }
      )
      if (!files) return
      this.phaseConfigFiles = files
      this.syncPhaseConfigImportLabel()
      this.showMessage(
        translate(this.appLocale, 'importConfigUploaded').replace(
          '{count}',
          String(files.length)
        ),
        'success'
      )
    })
    saveButton.prepend(createPhaseIcon(Save))
    saveButton.addEventListener('click', async () => {
      const { process, sequence, phase } = resolveWorkspacePhase(this.phaseStore.snapshot(), 'active')
      if (!process || !sequence || !phase || this.phaseSaveState.get(phase).saving) return
      const repository = this.phaseRepository
      let failed = false
      saveButton.disabled = true
      this.phaseSaveState.begin(phase.id)
      try {
        this.captureLoadedPhaseState()
        const phasesToSave = sequence.phases.filter((item, index) => item.id === phase.id ||
          this.phaseSaveState.get(item, { orderIndex: index + 1 }).changes.includes('order'))
        await Promise.all(phasesToSave.map(item => {
          this.cancelBackendPhaseSave(item.id)
          return this.saveBackendPhase(process.id, sequence.id, item.id)
        }))
        if (this.phaseRepository !== repository) return
        const profile = this.phaseStore.snapshot().presentationProfile
        if (this.phaseSaveState.get(phase, { styles: toPersistedPresentationProfile(profile) }).changes.includes('styles')) {
          await this.savePresentationProfile(profile)
        }
      } catch (error) {
        failed = true
        log.error('Failed to save backend Phase state:', error)
        this.showMessage(
          translate(this.appLocale, 'phaseSaveFailed'),
          'error'
        )
      } finally {
        if (this.phaseRepository === repository) {
          this.phaseSaveState.finish(phase.id, failed)
          const state = this.phaseStore.snapshot()
          const currentSequence = state.processes.find(item => item.id === process.id)
            ?.sequences.find(item => item.id === sequence.id)
          const current = currentSequence?.phases.find(item => item.id === phase.id)
          if (current && this.phaseSaveState.get(current, {
            orderIndex: currentSequence!.phases.indexOf(current) + 1,
            styles: toPersistedPresentationProfile(state.presentationProfile)
          }).saved) {
            this.showMessage(translate(this.appLocale, 'phaseSaved'), 'success')
          }
        }
        this.syncPhaseContextBar()
      }
    })
    processSelect.addEventListener('change', () => {
      if (processSelect.value) {
        void this.activateWorkspaceProcess(processSelect.value)
      }
    })
    sequenceSelect.addEventListener('change', () => {
      const state = this.phaseStore.snapshot()
      const process = state.processes.find(
        item => item.id === state.activeProcessId
      )
      if (process && sequenceSelect.value) {
        void this.activateWorkspaceSequence(process.id, sequenceSelect.value)
      }
    })
    phaseSelect.addEventListener('change', () => {
      const state = this.phaseStore.snapshot()
      const process = state.processes.find(
        item => item.id === state.activeProcessId
      )
      if (process?.activeSequenceId && phaseSelect.value) {
        void this.activateWorkspacePhase(
          process.id,
          process.activeSequenceId,
          phaseSelect.value,
          true,
          true
        )
      }
    })
  }

  private getPhaseConfigImportLabels(): PhaseConfigImportLabels {
    return {
      title: translate(this.appLocale, 'importConfigTitle'),
      close: translate(this.appLocale, 'importConfigClose'),
      skillPrompt: translate(this.appLocale, 'importSkillPrompt'),
      skillLoading: translate(this.appLocale, 'importSkillLoading'),
      skillEmpty: translate(this.appLocale, 'importSkillEmpty'),
      skillFailed: translate(this.appLocale, 'importSkillFailed'),
      dropTitle: translate(this.appLocale, 'importConfigDropTitle'),
      dropHint: translate(this.appLocale, 'importConfigDropHint'),
      browse: translate(this.appLocale, 'importConfigBrowse'),
      fileCount: translate(this.appLocale, 'configFilesSelected'),
      cancel: translate(this.appLocale, 'importConfigCancel'),
      confirm: translate(this.appLocale, 'importConfigConfirm'),
      uploading: translate(this.appLocale, 'importConfigUploading'),
      complete: translate(this.appLocale, 'importConfigComplete'),
      uploadFailed: translate(this.appLocale, 'importConfigUploadFailed')
    }
  }

  private syncPhaseConfigImportLabel() {
    const button = document.getElementById(
      'phaseConfigImport'
    ) as HTMLButtonElement | null
    const label = button?.querySelector('span')
    if (!button || !label) return
    const baseLabel = translate(this.appLocale, 'importConfig')
    label.textContent = this.phaseConfigFiles.length
      ? `${baseLabel} (${this.phaseConfigFiles.length})`
      : baseLabel
  }

  private syncPhaseContextBar() {
    this.getSimpleUiPlugin()?.refreshToolbar()
    const processSelect = document.getElementById(
      'phaseContextProcess'
    ) as HTMLSelectElement | null
    const sequenceSelect = document.getElementById(
      'phaseContextSequence'
    ) as HTMLSelectElement | null
    const phaseSelect = document.getElementById(
      'phaseContextPhase'
    ) as HTMLSelectElement | null
    const summary = document.getElementById('phaseContextSummary')
    const status = document.querySelector('#phaseContextStatus span')
    const saveButton = document.getElementById(
      'phaseContextSave'
    ) as HTMLButtonElement | null
    const styleButton = document.getElementById(
      'phaseHighlightStyleButton'
    ) as HTMLButtonElement | null
    if (!processSelect || !sequenceSelect || !phaseSelect || !summary || !status) return

    const state = this.phaseStore.snapshot()
    const process = state.processes.find(
      item => item.id === state.activeProcessId
    )
    const sequence = process?.sequences.find(
      item => item.id === process.activeSequenceId
    )
    processSelect.replaceChildren(
      ...state.processes.map(item => new Option(item.name, item.id))
    )
    processSelect.disabled = state.processes.length === 0
    processSelect.value = process?.id ?? ''
    sequenceSelect.replaceChildren(
      ...(process?.sequences.map(
        item =>
          new Option(
            `${this.appLocale === 'zh' ? '序列' : 'Sequence'} ${String(
              item.number
            ).padStart(2, '0')} · ${item.name}`,
            item.id
          )
      ) ?? [])
    )
    sequenceSelect.disabled = !process || process.sequences.length === 0
    sequenceSelect.value = sequence?.id ?? ''
    phaseSelect.replaceChildren(
      ...(sequence?.phases.map(
        phase =>
          new Option(
            `Phase ${String(phase.number).padStart(2, '0')} · ${phase.name}`,
            phase.id
          )
      ) ?? [])
    )
    phaseSelect.disabled = !sequence || sequence.phases.length === 0
    phaseSelect.value = sequence?.activePhaseId ?? ''
    const activePhase = sequence?.phases.find(phase => phase.id === sequence.activePhaseId)
    const saveState = activePhase ? this.phaseSaveState.get(activePhase, {
      orderIndex: sequence!.phases.indexOf(activePhase) + 1,
      styles: toPersistedPresentationProfile(state.presentationProfile)
    }) : undefined
    if (saveButton) {
      saveButton.disabled = !activePhase || !this.phaseRepository || Boolean(saveState?.saving) || this.isLoadingFile || Boolean(this.pendingPhase)
      saveButton.classList.toggle('has-unsaved-changes', Boolean(saveState && !saveState.saved))
      saveButton.title = saveState ? phaseSaveStatusText(this.appLocale, saveState) : translate(this.appLocale, 'savePhase')
      const saveLabel = saveButton.querySelector('span')
      if (saveLabel) saveLabel.textContent = translate(this.appLocale, saveState?.saving ? 'phaseSaving' : 'savePhase')
    }
    if (styleButton) {
      styleButton.disabled = !process
      styleButton.setAttribute('aria-haspopup', 'dialog')
    }
    summary.textContent = sequence
      ? `${sequence.phases.length} ${translate(this.appLocale, 'phaseCount')}`
      : translate(this.appLocale, 'noProcess')
    status.textContent = saveState
      ? phaseSaveStatusText(this.appLocale, saveState)
      : process
        ? translate(this.appLocale, 'noPhase')
        : translate(this.appLocale, 'waitingProcess')
    const statusElement = status.parentElement!
    statusElement.dataset.state = saveState
      ? saveState.saved ? 'saved' : saveState.failed ? 'failed' : saveState.saving ? 'saving' : 'unsaved'
      : 'idle'
    statusElement.setAttribute('role', 'status')
    statusElement.setAttribute('aria-live', 'polite')
    statusElement.title = status.textContent
    this.syncAppToolbarContext()
    this.syncManualCorrectionControls()
  }

  private syncAppToolbarContext() {
    const projectValue = document.getElementById('appToolbarProjectValue')
    const drawingValue = document.getElementById('appToolbarDrawingValue')
    if (!projectValue || !drawingValue) return
    projectValue.textContent =
      this.activeProject?.name ?? translate(this.appLocale, 'noProjectSelected')

    const state = this.phaseStore.snapshot()
    const process = state.processes.find(
      item => item.id === state.activeProcessId
    )
    const sequence = process?.sequences.find(
      item => item.id === process.activeSequenceId
    )
    const phase = sequence?.phases.find(
      item => item.id === sequence.activePhaseId
    )
    drawingValue.textContent =
      phase?.drawing.kind === 'assigned'
        ? phase.drawing.displayName
        : this.hasOpenedFile
          ? document.title.split(' · ')[0]
          : translate(this.appLocale, 'noDrawingOpen')
  }

  private async activateWorkspaceProcess(processId: string) {
    this.captureLoadedPhaseState()
    const process = this.phaseStore
      .snapshot()
      .processes.find(item => item.id === processId)
    if (!process) return
    const sequence = process.sequences.find(
      item => item.id === process.activeSequenceId
    )
    this.phaseStore.activate(processId, sequence?.id, sequence?.activePhaseId)
    this.phaseStore.persist()
    this.phasePanel?.render()
    this.syncPhaseContextBar()
    if (sequence?.activePhaseId) {
      await this.activateWorkspacePhase(
        processId,
        sequence.id,
        sequence.activePhaseId
      )
    }
  }

  private async deleteWorkspaceProcess(processId: string) {
    this.captureLoadedPhaseState()
    if (this.phaseRepository) {
      await this.deleteBackendProcess(processId)
      return
    }
    const stateBeforeDelete = this.phaseStore.snapshot()
    const process = stateBeforeDelete.processes.find(item => item.id === processId)
    if (!process) throw new Error('Process was not found')
    const wasActive = stateBeforeDelete.activeProcessId === processId
    const wasLoaded = this.loadedPhase?.processId === processId
    const deleted = this.phaseStore.deleteProcess(processId)
    const stateAfterDelete = this.phaseStore.snapshot()
    this.phaseStore.persist()
    this.reportStore.reconcile(stateAfterDelete)
    this.reportStore.persist()

    await Promise.all(
      deleted.sequences.flatMap(sequence =>
        sequence.phases.map(async phase => {
          if (phase.drawing.kind !== 'assigned') return
          const drawing = stateBeforeDelete.drawingAssets[phase.drawing.assetId]
          if (
            drawing?.kind === 'local' &&
            !stateAfterDelete.drawingAssets[phase.drawing.assetId]
          ) {
            await this.drawingAssetStore.delete(phase.drawing.assetId)
          }
        })
      )
    )

    if (wasLoaded) this.invalidateLoadedPhaseBinding()
    this.phasePanel?.render()
    this.syncPhaseContextBar()
    if (!wasActive) return

    const nextProcess = stateAfterDelete.processes.find(
      item => item.id === stateAfterDelete.activeProcessId
    )
    const nextSequence = nextProcess?.sequences.find(
      item => item.id === nextProcess.activeSequenceId
    )
    if (nextProcess && nextSequence?.activePhaseId) {
      await this.activateWorkspaceProcess(nextProcess.id)
      return
    }

    this.showEmptyWorkspaceDrawing()
  }

  private async deleteBackendProcess(processId: string): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) return
    try {
      const wasLoaded = this.loadedPhase?.processId === processId
      await repository.deleteProcess(processId)
      const workspace = await repository.load()
      this.replaceBackendWorkspace(workspace, this.getProjectPresentationProfile())
      this.phaseStore.persist()
      this.reportStore.reconcile(workspace)
      this.reportStore.persist()
      if (wasLoaded) this.invalidateLoadedPhaseBinding()
      this.phasePanel?.render()
      this.syncPhaseContextBar()
      this.showMessage('Process 已从后台删除', 'success')
    } catch (error) {
      log.error('Failed to delete backend Process:', error)
      this.showMessage('Process 删除失败', 'error')
      throw error
    }
  }

  private async createWorkspaceSequence(request: NewSequenceRequest) {
    this.captureLoadedPhaseState()
    if (this.phaseRepository) {
      try {
        const sequenceId = await this.phaseRepository.createSequence(request)
        const presentationProfile = this.getProjectPresentationProfile()
        const workspace = await this.phaseRepository.load()
        this.replaceBackendWorkspace(workspace, presentationProfile)
        this.phaseStore.activate(request.processId, String(sequenceId))
        this.phaseStore.persist()
        this.phasePanel?.render()
        this.syncPhaseContextBar()
        this.showMessage('Sequence 已保存到后台', 'success')
      } catch (error) {
        log.error('Failed to create backend Sequence:', error)
        this.showMessage('Sequence 保存失败', 'error')
      }
      return
    }
    const sequence = this.phaseStore.createSequence(
      request.processId,
      request.number,
      request.name
    )
    this.phaseStore.persist()
    await this.activateWorkspaceSequence(request.processId, sequence.id)
  }

  private async renameBackendSequence(
    processId: string,
    sequenceId: string,
    name: string
  ): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) return
    try {
      const process = this.phaseStore
        .snapshot()
        .processes.find(item => item.id === processId)
      const sequenceIndex = process?.sequences.findIndex(
        item => item.id === sequenceId
      )
      const sequence =
        sequenceIndex !== undefined && sequenceIndex >= 0
          ? process?.sequences[sequenceIndex]
          : undefined
      if (!sequence) throw new Error('Sequence was not found')
      await repository.updateSequence(
        processId,
        { ...sequence, name },
        sequenceIndex! + 1
      )
      await this.reloadBackendWorkspace(processId, sequenceId)
      this.showMessage('Sequence 已更新', 'success')
    } catch (error) {
      log.error('Failed to rename backend Sequence:', error)
      this.showMessage('Sequence 更新失败', 'error')
    }
  }

  private async reorderBackendSequence(
    processId: string,
    sequenceId: string,
    targetIndex: number
  ): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) return
    try {
      const process = this.phaseStore
        .snapshot()
        .processes.find(item => item.id === processId)
      if (!process) throw new Error('Process was not found')
      const sequences = [...process.sequences]
      const currentIndex = sequences.findIndex(item => item.id === sequenceId)
      if (
        currentIndex < 0 ||
        targetIndex < 0 ||
        targetIndex >= sequences.length
      ) {
        throw new Error('Sequence target index is out of range')
      }
      const [sequence] = sequences.splice(currentIndex, 1)
      sequences.splice(targetIndex, 0, sequence)
      await Promise.all(
        sequences.map((item, index) =>
          repository.updateSequence(processId, item, index + 1)
        )
      )
      await this.reloadBackendWorkspace(processId, sequenceId)
      this.showMessage('Sequence 顺序已更新', 'success')
    } catch (error) {
      log.error('Failed to reorder backend Sequence:', error)
      this.showMessage('Sequence 排序失败', 'error')
    }
  }

  private async reloadBackendWorkspace(
    processId?: string,
    sequenceId?: string,
    phaseId?: string
  ): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) return
    const presentationProfile = this.getProjectPresentationProfile()
    const workspace = await repository.load()
    this.replaceBackendWorkspace(workspace, presentationProfile)
    if (processId) this.phaseStore.activate(processId, sequenceId, phaseId)
    this.phaseStore.persist()
    this.phasePanel?.render()
    this.syncPhaseContextBar()
  }

  private replaceBackendWorkspace(
    workspace: PhaseWorkspaceState,
    presentationProfile: PresentationProfile
  ) {
    const localState = this.phaseStore.snapshot()
    const localPhases = new Map(localState.processes.flatMap(process =>
      process.sequences.flatMap(sequence => sequence.phases.map(phase => [phase.id, phase] as const))
    ))
    for (const process of workspace.processes) {
      for (const sequence of process.sequences) {
        sequence.phases = sequence.phases.map((phase, index) => {
          const local = localPhases.get(phase.id)
          if (local && this.phaseSaveState.has(local.id) && !this.phaseSaveState.get(local).saved) return local
          this.phaseSaveState.accept(phase, index + 1)
          return phase
        })
      }
    }
    this.phaseStore = new PhaseWorkspaceStore({
      ...workspace,
      presentationProfile
    })
  }

  private getOrCreateProjectPresentationProfile(
    projectId: number,
    fallback: PresentationProfile
  ): PresentationProfile {
    const existing = this.projectPresentationProfiles.get(projectId)
    const source = existing ?? fallback
    const profile = clonePresentationProfile(initializeProjectDeviceStyles(source)?.profile ?? source)
    this.projectPresentationProfiles.set(projectId, profile)
    return clonePresentationProfile(profile)
  }

  private getProjectPresentationProfile(): PresentationProfile {
    if (this.activeProjectId === undefined) {
      return clonePresentationProfile(this.phaseStore.snapshot().presentationProfile)
    }
    return this.getOrCreateProjectPresentationProfile(
      this.activeProjectId,
      this.phaseStore.snapshot().presentationProfile
    )
  }

  private async copyWorkspaceSequence(request: CopySequenceRequest) {
    if (this.phaseRepository) {
      try {
        this.captureLoadedPhaseState()
        const process = this.phaseStore
          .snapshot()
          .processes.find(item => item.id === request.processId)
        const source = process?.sequences.find(
          item => item.id === request.sequenceId
        )
        if (!source) throw new Error('Sequence was not found')
        const sequenceId = await this.phaseRepository.createSequence(request)
        for (const [index, phase] of source.phases.entries()) {
          await this.phaseRepository.createPhase({
            sequenceId: String(sequenceId),
            number: phase.number,
            name: phase.name,
            orderIndex: index + 1,
            data: this.phaseRepository.createPhaseData(phase)
          })
        }
        await this.reloadBackendWorkspace(request.processId, String(sequenceId))
        this.showMessage('Sequence 已复制到后台', 'success')
      } catch (error) {
        log.error('Failed to copy backend Sequence:', error)
        this.showMessage('Sequence 复制失败', 'error')
      }
      return
    }
    this.captureLoadedPhaseState()
    const sequence = this.phaseStore.copySequence(
      request.processId,
      request.sequenceId,
      request.number,
      request.name
    )
    this.phaseStore.persist()
    await this.activateWorkspaceSequence(request.processId, sequence.id)
  }

  private async copyWorkspacePhase(request: CopyPhaseRequest) {
    let replacementSaved = false
    try {
      this.captureLoadedPhaseState()
      if (request.mode === 'replace') {
        const wasLoaded = this.loadedPhase?.phaseId === request.targetPhaseId
        if (this.phaseRepository) {
          this.cancelBackendPhaseSave(request.targetPhaseId)
          await this.phaseSaveTasks.get(request.targetPhaseId)?.catch(() => undefined)
          const draft = new PhaseWorkspaceStore(this.phaseStore.snapshot())
          const replacement = draft.copyPhaseOver(
            request.processId,
            request.sourceSequenceId,
            request.sourcePhaseId,
            request.targetSequenceId,
            request.targetPhaseId
          )
          const targetSequence = this.phaseStore.snapshot().processes
            .find(process => process.id === request.processId)?.sequences
            .find(sequence => sequence.id === request.targetSequenceId)
          const targetIndex = targetSequence?.phases.findIndex(phase => phase.id === request.targetPhaseId) ?? -1
          if (targetIndex < 0) throw new Error('Target Phase was not found')
          await this.phaseRepository.updatePhaseContent(
            request.targetSequenceId,
            replacement
          )
          replacementSaved = true
          if (wasLoaded) this.invalidateLoadedPhaseBinding(true)
          this.phaseStore.replacePhase(request.processId, request.targetSequenceId, replacement)
          this.phaseSaveState.accept(replacement, targetIndex + 1)
          this.phaseStore.persist()
        } else {
          this.phaseStore.copyPhaseOver(
            request.processId,
            request.sourceSequenceId,
            request.sourcePhaseId,
            request.targetSequenceId,
            request.targetPhaseId
          )
          if (wasLoaded) this.invalidateLoadedPhaseBinding(true)
          this.phaseStore.persist()
        }
        await this.activateWorkspacePhase(
          request.processId,
          request.targetSequenceId,
          request.targetPhaseId,
          false
        )
        this.showMessage('Phase 已替换', 'success')
        return
      }
      if (this.phaseRepository) {
        const source = this.phaseStore
          .snapshot()
          .processes.find(process => process.id === request.processId)
          ?.sequences.find(item => item.id === request.sourceSequenceId)
          ?.phases.find(item => item.id === request.sourcePhaseId)
        if (!source) throw new Error('Source phase was not found')
        const phaseId = await this.phaseRepository.createPhase({
          sequenceId: request.targetSequenceId,
          number: request.number,
          name: request.name,
          data: this.phaseRepository.createPhaseData(source)
        })
        await this.reloadBackendWorkspace(
          request.processId,
          request.targetSequenceId,
          String(phaseId)
        )
        this.showMessage('Phase 已复制到后台', 'success')
        return
      }
      const phase = this.phaseStore.copyPhase(
        request.processId,
        request.sourceSequenceId,
        request.sourcePhaseId,
        request.targetSequenceId,
        request.number,
        request.name
      )
      this.phaseStore.persist()
      this.syncPhaseContextBar()
      await this.activateWorkspacePhase(
        request.processId,
        request.targetSequenceId,
        phase.id
      )
      this.showMessage(`Phase ${phase.number} copied`, 'success')
    } catch (error) {
      log.error('Failed to copy phase:', error)
      if (replacementSaved) {
        this.phasePanel?.render()
        this.syncPhaseContextBar()
        this.showMessage(translate(this.appLocale, 'phaseSavedRefreshFailed'), 'error')
        return
      }
      this.showMessage(String(error), 'error')
      throw error
    }
  }

  private async activateWorkspaceSequence(
    processId: string,
    sequenceId: string
  ) {
    const process = this.phaseStore
      .snapshot()
      .processes.find(item => item.id === processId)
    const sequence = process?.sequences.find(item => item.id === sequenceId)
    if (!sequence) throw new Error('Sequence was not found')
    if (sequence.activePhaseId) {
      await this.activateWorkspacePhase(
        processId,
        sequenceId,
        sequence.activePhaseId
      )
      return
    }
    this.captureLoadedPhaseState()
    this.phaseStore.activate(processId, sequenceId, sequence.activePhaseId)
    this.phaseStore.persist()
    this.phasePanel?.render()
    this.syncPhaseContextBar()
    this.showEmptyWorkspaceDrawing()
  }

  private async deleteWorkspaceSequence(
    processId: string,
    sequenceId: string
  ) {
    this.captureLoadedPhaseState()
    if (this.phaseRepository) {
      try {
        const wasLoaded =
          this.loadedPhase?.processId === processId &&
          this.loadedPhase.sequenceId === sequenceId
        await this.phaseRepository.deleteSequence(sequenceId)
        await this.reloadBackendWorkspace(processId)
        if (wasLoaded) this.invalidateLoadedPhaseBinding()
        this.showMessage('Sequence 已从后台删除', 'success')
      } catch (error) {
        log.error('Failed to delete backend Sequence:', error)
        this.showMessage('Sequence 删除失败', 'error')
        throw error
      }
      return
    }
    const stateBeforeDelete = this.phaseStore.snapshot()
    const sequence = stateBeforeDelete.processes
      .find(process => process.id === processId)
      ?.sequences.find(item => item.id === sequenceId)
    if (!sequence) throw new Error('Sequence was not found')
    const wasActive =
      stateBeforeDelete.activeProcessId === processId &&
      stateBeforeDelete.processes.find(process => process.id === processId)
        ?.activeSequenceId === sequenceId
    const wasLoaded =
      this.loadedPhase?.processId === processId &&
      this.loadedPhase.sequenceId === sequenceId
    const deleted = this.phaseStore.deleteSequence(processId, sequenceId)
    const stateAfterDelete = this.phaseStore.snapshot()
    this.phaseStore.persist()
    await Promise.all(
      deleted.phases.map(async phase => {
        if (phase.drawing.kind !== 'assigned') return
        const drawing = stateBeforeDelete.drawingAssets[phase.drawing.assetId]
        if (drawing?.kind === 'local' && !stateAfterDelete.drawingAssets[phase.drawing.assetId]) {
          await this.drawingAssetStore.delete(phase.drawing.assetId)
        }
      })
    )
    if (wasLoaded) {
      this.invalidateLoadedPhaseBinding()
    }
    this.phasePanel?.render()
    this.syncPhaseContextBar()
    const process = stateAfterDelete.processes.find(item => item.id === processId)
    const nextSequence = process?.sequences.find(
      item => item.id === process.activeSequenceId
    )
    if (wasActive && nextSequence) {
      await this.activateWorkspaceSequence(processId, nextSequence.id)
    } else if (wasActive) {
      this.showEmptyWorkspaceDrawing()
    }
  }

  private async restoreActiveWorkspacePhase() {
    const state = this.phaseStore.snapshot()
    const { process, sequence, phase } = resolveWorkspacePhase(state, 'active')
    if (!process || !sequence || !phase) {
      this.showEmptyWorkspaceDrawing()
      return
    }
    try {
      await this.activateWorkspacePhase(
        process.id,
        sequence.id,
        phase.id
      )
    } catch (error) {
      log.warn('Unable to restore the active phase drawing:', error)
      this.showMessage('阶段图纸不可用，请重新关联图纸', 'error')
    }
  }

  private async createWorkspacePhase(request: NewPhaseRequest) {
    try {
      if (this.phaseRepository) {
        await this.createBackendPhase(request)
        return
      }
      let source: Parameters<PhaseWorkspaceStore['createPhase']>[0]['source']
      if (request.sourceKind === 'previous') {
        source = {
          kind: 'previous',
          displayName: request.drawingDisplayName
        }
      } else if (request.sourceKind === 'history') {
        if (!request.sourcePhaseId) throw new Error('请选择历史阶段')
        source = {
          kind: 'history',
          phaseId: request.sourcePhaseId,
          displayName: request.drawingDisplayName
        }
      } else if (request.sourceKind === 'unassigned') {
        source = { kind: 'unassigned' }
      } else if (request.sourceKind === 'project') {
        throw new Error('Project PID requires a backend Project')
      } else {
        const drawing = await this.createDrawingAsset(request)
        source = {
          kind: 'new',
          drawing,
          displayName: request.drawingDisplayName
        }
      }
      const phase = this.phaseStore.createPhase({
        processId: request.processId,
        sequenceId: request.sequenceId,
        number: request.number,
        name: request.name,
        source
      })
      this.phaseStore.persist()
      this.syncPhaseContextBar()
      await this.activateWorkspacePhase(
        request.processId,
        request.sequenceId,
        phase.id
      )
      this.showMessage(`Phase ${phase.number} created`, 'success')
    } catch (error) {
      log.error('Failed to create phase:', error)
      this.showMessage(String(error), 'error')
      throw error
    }
  }

  private async createBackendPhase(request: NewPhaseRequest): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) return
    const state = this.phaseStore.snapshot()
    const sequence = state.processes
      .find(process => process.id === request.processId)
      ?.sequences.find(item => item.id === request.sequenceId)
    if (!sequence) throw new Error('Sequence was not found')

    let sourcePhase: (typeof sequence.phases)[number] | undefined
    if (request.sourceKind === 'previous') {
      sourcePhase = sequence.phases[sequence.phases.length - 1]
      if (!sourcePhase) throw new Error('上一 Phase 不存在')
    } else if (request.sourceKind === 'history') {
      sourcePhase = sequence.phases.find(
        phase => phase.id === request.sourcePhaseId
      )
      if (!sourcePhase) throw new Error('历史 Phase 不存在')
    }

    let drawing: { fileId: number; displayName: string } | undefined
    if (request.sourceKind === 'local') {
      if (!request.file) throw new Error('请选择 DWG 文件')
      drawing = await repository.uploadDrawing(request.file)
      if (request.drawingDisplayName.trim()) {
        drawing.displayName = request.drawingDisplayName.trim()
      }
    } else if (request.sourceKind === 'project') {
      if (!Number.isInteger(request.fileId) || (request.fileId ?? 0) < 1) {
        throw new Error('请选择 Project PID')
      }
      const projectFileIds = new Set(this.activeProject?.fileIds ?? [])
      if (!projectFileIds.has(request.fileId!)) {
        throw new Error('所选图纸不属于当前 Project')
      }
      const projectDrawing = state.drawingAssets[`file:${request.fileId}`]
      if (!projectDrawing) throw new Error('所选 Project PID 不存在')
      if (!isProjectPidFile(projectDrawing.sourceName)) {
        throw new Error('Project PID 仅支持 .pdi 文件')
      }
      drawing = {
        fileId: request.fileId!,
        displayName:
          request.drawingDisplayName.trim() || projectDrawing.sourceName
      }
    } else if (request.sourceKind === 'url' || request.sourceKind === 'blank') {
      throw new Error('实际后台仅支持上传文件，暂不支持 URL 或空白图纸')
    }

    const phaseId = await repository.createPhase({
      sequenceId: request.sequenceId,
      number: request.number,
      name: request.name,
      data: repository.createPhaseData(sourcePhase, drawing)
    })
    await this.reloadBackendWorkspace(
      request.processId,
      request.sequenceId,
      String(phaseId)
    )
    await this.activateWorkspacePhase(
      request.processId,
      request.sequenceId,
      String(phaseId),
      false
    )
    this.showMessage(`Phase ${request.number} 已保存到后台`, 'success')
  }

  private async deleteWorkspacePhase(
    processId: string,
    sequenceId: string,
    phaseId: string
  ) {
    try {
      if (this.phaseRepository) {
        this.cancelBackendPhaseSave(phaseId)
        const wasLoaded =
          this.loadedPhase?.processId === processId &&
          this.loadedPhase.sequenceId === sequenceId &&
          this.loadedPhase.phaseId === phaseId
        await this.phaseRepository.deletePhase(phaseId)
        const workspace = await this.phaseRepository.load()
        this.replaceBackendWorkspace(workspace, this.getProjectPresentationProfile())
        const nextPhase = workspace.processes
          .find(process => process.id === processId)
          ?.sequences.find(sequence => sequence.id === sequenceId)?.phases[0]
        this.phaseStore.activate(processId, sequenceId, nextPhase?.id)
        this.phaseStore.persist()
        if (wasLoaded) this.invalidateLoadedPhaseBinding()
        this.phasePanel?.render()
        this.syncPhaseContextBar()
        if (wasLoaded && nextPhase) {
          await this.activateWorkspacePhase(processId, sequenceId, nextPhase.id)
        }
        this.showMessage('Phase 已从后台删除', 'success')
        return
      }
      const stateBeforeDelete = this.phaseStore.snapshot()
      const phase = stateBeforeDelete.processes
        .find(process => process.id === processId)
        ?.sequences.find(item => item.id === sequenceId)
        ?.phases.find(item => item.id === phaseId)
      if (!phase) throw new Error('Phase was not found')
      const drawing =
        phase.drawing.kind === 'assigned'
          ? stateBeforeDelete.drawingAssets[phase.drawing.assetId]
          : undefined

      this.captureLoadedPhaseState()
      const wasLoaded =
        this.loadedPhase?.processId === processId &&
        this.loadedPhase.sequenceId === sequenceId &&
        this.loadedPhase.phaseId === phaseId
      this.phaseStore.deletePhase(processId, sequenceId, phaseId)
      const stateAfterDelete = this.phaseStore.snapshot()
      this.phaseStore.persist()

      if (
        drawing?.kind === 'local' &&
        phase.drawing.kind === 'assigned' &&
        !stateAfterDelete.drawingAssets[phase.drawing.assetId]
      ) {
        await this.drawingAssetStore.delete(phase.drawing.assetId)
      }
      if (wasLoaded) {
        this.invalidateLoadedPhaseBinding()
      }

      const process = stateAfterDelete.processes.find(item => item.id === processId)
      const sequence = process?.sequences.find(item => item.id === sequenceId)
      this.phasePanel?.render()
      this.syncPhaseContextBar()
      if (wasLoaded && sequence?.activePhaseId) {
        await this.activateWorkspacePhase(
          processId,
          sequenceId,
          sequence.activePhaseId
        )
      } else if (wasLoaded) {
        this.showEmptyWorkspaceDrawing()
      }
      this.showMessage(`Phase ${phase.number} deleted`, 'success')
    } catch (error) {
      log.error('Failed to delete phase:', error)
      this.showMessage(String(error), 'error')
      throw error
    }
  }

  private async renameBackendPhase(
    processId: string,
    sequenceId: string,
    phaseId: string,
    name: string
  ): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) return
    try {
      this.captureLoadedPhaseState()
      this.cancelBackendPhaseSave(phaseId)
      this.phaseStore.renamePhase(processId, sequenceId, phaseId, name)
      this.phaseStore.persist()
      this.phasePanel?.render()
      await this.saveBackendPhase(processId, sequenceId, phaseId)
      this.showMessage('Phase 已更新', 'success')
    } catch (error) {
      log.error('Failed to rename backend Phase:', error)
      this.showMessage('Phase 更新失败', 'error')
    }
  }

  private async reorderBackendPhase(
    processId: string,
    sequenceId: string,
    phaseId: string,
    targetIndex: number
  ): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) return
    await this.workspaceLoading.run(translate(this.appLocale, 'loadingPhase'), async () => {
      try {
        this.captureLoadedPhaseState()
        const sequence = this.phaseStore
          .snapshot()
          .processes.find(process => process.id === processId)
          ?.sequences.find(item => item.id === sequenceId)
        if (!sequence) throw new Error('Sequence was not found')
        const phases = [...sequence.phases]
        const currentIndex = phases.findIndex(item => item.id === phaseId)
        if (currentIndex < 0 || targetIndex < 0 || targetIndex >= phases.length) {
          throw new Error('Phase target index is out of range')
        }
        if (currentIndex === targetIndex) return
        for (const item of phases) this.cancelBackendPhaseSave(item.id)
        await Promise.all(phases.map(item => this.phaseSaveTasks.get(item.id)))
        const [phase] = phases.splice(currentIndex, 1)
        phases.splice(targetIndex, 0, phase)
        await repository.reorderPhases(sequenceId, phases.map(item => item.id), undefined,
          sequence.phases.map(item => item.id))
        if (this.phaseRepository !== repository) return
        this.phaseStore.reorderPhase(processId, sequenceId, phaseId, targetIndex)
        phases.forEach((item, index) => this.phaseSaveState.acceptOrder(item.id, index + 1))
        this.phaseStore.persist()
        this.phasePanel?.render()
        this.syncPhaseContextBar()
        this.showMessage(translate(this.appLocale, 'phaseOrderUpdated'), 'success')
      } catch (error) {
        log.error('Failed to reorder backend Phase:', error)
        if (this.phaseRepository !== repository) return
        try {
          await this.reloadBackendSequence(processId, sequenceId)
          this.showMessage(translate(this.appLocale, 'phaseOrderFailed'), 'error')
        } catch (refreshError) {
          log.error('Failed to refresh Sequence after reorder failure:', refreshError)
          this.showMessage(translate(this.appLocale, 'phaseOrderRefreshFailed'), 'error')
        }
      }
    })
  }

  private async reloadBackendSequence(processId: string, sequenceId: string): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) return
    const drawingAssets = this.phaseStore.snapshot().drawingAssets
    const incoming = await repository.loadSequencePhases(sequenceId, drawingAssets)
    if (this.phaseRepository !== repository) return
    const state = this.phaseStore.snapshot()
    const sequence = state.processes.find(process => process.id === processId)
      ?.sequences.find(item => item.id === sequenceId)
    if (!sequence) return
    const localPhases = new Map(sequence.phases.map(phase => [phase.id, phase]))
    sequence.phases = incoming.map((phase, index) => {
      const local = localPhases.get(phase.id)
      const keepLocal = local && this.phaseSaveState.has(local.id) && !this.phaseSaveState.get(local).saved
      if (keepLocal) this.phaseSaveState.acceptOrder(phase.id, index + 1)
      else this.phaseSaveState.accept(phase, index + 1)
      return keepLocal ? local : phase
    })
    if (!sequence.phases.some(phase => phase.id === sequence.activePhaseId)) {
      sequence.activePhaseId = sequence.phases[0]?.id
    }
    for (const [id, asset] of Object.entries(drawingAssets)) {
      if (!state.drawingAssets[id]) state.drawingAssets[id] = asset
    }
    this.phaseStore = new PhaseWorkspaceStore(state)
    this.phaseStore.persist()
    this.phasePanel?.render()
    this.syncPhaseContextBar()
  }

  private async createDrawingAsset(
    request: NewPhaseRequest | DrawingAssociationRequest
  ): Promise<DrawingAssetRef> {
    const id = crypto.randomUUID()
    if (request.sourceKind === 'local') {
      if (!request.file) throw new Error('请选择 DWG 或 DXF 图纸')
      const content = await this.readFile(request.file)
      await this.drawingAssetStore.put({
        id,
        fileName: request.file.name,
        content,
        updatedAt: new Date().toISOString()
      })
      return { id, kind: 'local', sourceName: request.file.name }
    }
    if (request.sourceKind === 'url') {
      const url = request.url?.trim()
      if (!url) throw new Error('请输入图纸 URL')
      return { id, kind: 'url', sourceName: this.getFileNameFromUrl(url), url }
    }
    return { id, kind: 'blank', sourceName: request.drawingDisplayName }
  }

  private async associateWorkspaceDrawing(
    request: DrawingAssociationRequest
  ) {
    return this.workspaceLoading.run(
      translate(this.appLocale, 'loadingPhase'),
      async () => {
        try {
          this.captureLoadedPhaseState()
          if (this.phaseRepository) {
            await this.associateBackendDrawing(request)
            return
          }
          let removed: DrawingAssetRef | undefined
          if (request.sourceKind === 'marked') {
            if (
              !request.sourceProcessId ||
              !request.sourceSequenceId ||
              !request.sourcePhaseId
            ) {
              throw new Error('请选择已标记 Phase')
            }
            removed = this.phaseStore.associateMarkedPhase(
              request.processId,
              request.sequenceId,
              request.phaseId,
              request.sourceProcessId,
              request.sourceSequenceId,
              request.sourcePhaseId
            )
          } else {
            throw new Error('Project PID association requires a backend Project')
          }
          this.phaseStore.persist()
          if (removed?.kind === 'local') {
            await this.drawingAssetStore.delete(removed.id)
          }
          this.phasePanel?.render()
          this.syncPhaseContextBar()
          await this.activateWorkspacePhase(
            request.processId,
            request.sequenceId,
            request.phaseId,
            false
          )
          this.showMessage('阶段图纸已关联', 'success')
        } catch (error) {
          log.error('Failed to associate phase drawing:', error)
          this.showMessage(String(error), 'error')
          throw error
        }
      }
    )
  }

  private async associateBackendDrawing(
    request: DrawingAssociationRequest
  ): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) return
    const state = this.phaseStore.snapshot()
    const sequence = state.processes
      .find(process => process.id === request.processId)
      ?.sequences.find(item => item.id === request.sequenceId)
    const phaseIndex = sequence?.phases.findIndex(
      item => item.id === request.phaseId
    )
    const phase =
      phaseIndex !== undefined && phaseIndex >= 0
        ? sequence?.phases[phaseIndex]
        : undefined
    if (!phase) throw new Error('Phase was not found')

    const projectFileIds = new Set(this.activeProject?.fileIds ?? [])
    let fileId: number
    let displayName: string
    if (request.sourceKind === 'project') {
      if (!Number.isInteger(request.fileId) || (request.fileId ?? 0) < 1) {
        throw new Error('请选择 Project PID')
      }
      fileId = request.fileId!
      const drawing = state.drawingAssets[`file:${fileId}`]
      if (!drawing) throw new Error('所选 Project PID 不存在')
      if (!isProjectPidFile(drawing.sourceName)) {
        throw new Error('Project PID 仅支持 .pdi 文件')
      }
      displayName = request.drawingDisplayName.trim() || drawing.sourceName
    } else if (request.sourceKind === 'marked') {
      const source = state.processes
        .find(process => process.id === request.sourceProcessId)
        ?.sequences.find(item => item.id === request.sourceSequenceId)
        ?.phases.find(item => item.id === request.sourcePhaseId)
      if (!source || source.drawing.kind !== 'assigned') {
        throw new Error('所选 Phase 未关联后台图纸')
      }
      const match = /^file:(\d+)$/.exec(source.drawing.assetId)
      if (!match) throw new Error('所选 Phase 不是后台图纸')
      fileId = Number(match[1])
      displayName =
        request.drawingDisplayName.trim() || source.drawing.displayName
    } else {
      throw new Error('不支持的图纸关联方式')
    }
    if (!projectFileIds.has(fileId)) {
      throw new Error('所选图纸不属于当前 Project')
    }

    this.cancelBackendPhaseSave(request.phaseId)
    if (request.sourceKind === 'marked') {
      if (
        !request.sourceProcessId ||
        !request.sourceSequenceId ||
        !request.sourcePhaseId
      ) {
        throw new Error('请选择已标记 Phase')
      }
      this.phaseStore.associateMarkedPhase(
        request.processId,
        request.sequenceId,
        request.phaseId,
        request.sourceProcessId,
        request.sourceSequenceId,
        request.sourcePhaseId
      )
      this.phaseStore.renameDrawing(
        request.processId, request.sequenceId, request.phaseId, displayName
      )
    } else {
      this.phaseStore.associateDrawing(
        request.processId,
        request.sequenceId,
        request.phaseId,
        state.drawingAssets[`file:${fileId}`],
        displayName
      )
    }
    this.phaseStore.persist()
    this.phasePanel?.render()
    await this.saveBackendPhase(request.processId, request.sequenceId, request.phaseId)
    this.invalidateLoadedPhaseBinding()
    await this.reloadBackendWorkspace(
      request.processId,
      request.sequenceId,
      request.phaseId
    )
    await this.activateWorkspacePhase(
      request.processId,
      request.sequenceId,
      request.phaseId,
      false
    )
    this.showMessage('阶段图纸已保存到后台', 'success')
  }

  private async renameBackendDrawing(
    processId: string,
    sequenceId: string,
    phaseId: string,
    name: string
  ): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) return
    try {
      const sequence = this.phaseStore
        .snapshot()
        .processes.find(process => process.id === processId)
        ?.sequences.find(item => item.id === sequenceId)
      const phaseIndex = sequence?.phases.findIndex(item => item.id === phaseId)
      const phase =
        phaseIndex !== undefined && phaseIndex >= 0
          ? sequence?.phases[phaseIndex]
          : undefined
      if (!phase || phase.drawing.kind !== 'assigned') {
        throw new Error('Phase drawing was not found')
      }
      const displayName = name.trim()
      if (!displayName) throw new Error('Drawing display name is required')
      this.cancelBackendPhaseSave(phaseId)
      this.phaseStore.renameDrawing(processId, sequenceId, phaseId, displayName)
      this.phaseStore.persist()
      await this.saveBackendPhase(processId, sequenceId, phaseId)
      if (this.loadedPhase?.phaseId === phaseId) document.title = displayName
      this.showMessage('图纸显示名已更新', 'success')
    } catch (error) {
      log.error('Failed to rename backend drawing:', error)
      this.showMessage('图纸显示名更新失败', 'error')
    }
  }

  private async activateWorkspacePhase(
    processId: string,
    sequenceId: string,
    phaseId: string,
    captureCurrentState = true,
    revealInPhaseList = false
  ) {
    return this.workspaceLoading.run(
      translate(this.appLocale, 'loadingPhase'),
      async loading => {
        try {
          await this.loadAndActivateWorkspacePhase(
            processId, sequenceId, phaseId, captureCurrentState, loading, revealInPhaseList
          )
        } catch (error) {
          if (!loading.isCurrent()) return
          this.invalidateLoadedPhaseBinding()
          throw error
        }
      }
    )
  }

  private async loadAndActivateWorkspacePhase(
    processId: string,
    sequenceId: string,
    phaseId: string,
    captureCurrentState: boolean,
    loading: WorkspaceLoadingTask,
    revealInPhaseList: boolean
  ) {
    const activationToken = ++this.phaseActivationToken
    this.brushHighlightFeature?.suspend()
    if (captureCurrentState) this.captureLoadedPhaseState()
    if (captureCurrentState && this.loadedPhase) {
      this.cancelBackendPhaseSave(this.loadedPhase.phaseId)
      await this.saveBackendPhase(
        this.loadedPhase.processId,
        this.loadedPhase.sequenceId,
        this.loadedPhase.phaseId
      )
    }
    if (activationToken !== this.phaseActivationToken || !loading.isCurrent()) return

    const state = this.phaseStore.snapshot()
    const process = state.processes.find(item => item.id === processId)
    const sequence = process?.sequences.find(item => item.id === sequenceId)
    const cachedPhase = sequence?.phases.find(item => item.id === phaseId)
    const repository = this.phaseRepository
    if (!cachedPhase || !repository) throw new Error('Phase was not found')
    const phaseIndex = sequence?.phases.findIndex(item => item.id === phaseId) ?? 0
    let phase = await repository.loadPhase(
      phaseId,
      state.drawingAssets,
      phaseIndex
    )
    if (activationToken !== this.phaseActivationToken || !loading.isCurrent()) return
    if (this.phaseSaveState.has(cachedPhase.id) && !this.phaseSaveState.get(cachedPhase).saved) {
      await this.saveBackendPhase(processId, sequenceId, phaseId)
      if (activationToken !== this.phaseActivationToken || !loading.isCurrent()) return
      phase = await repository.loadPhase(phaseId, state.drawingAssets, phaseIndex)
      if (activationToken !== this.phaseActivationToken || !loading.isCurrent()) return
    }
    this.phaseSaveState.accept(phase, phaseIndex + 1)
    this.phaseStore.replacePhase(processId, sequenceId, phase)
    const refreshedState = this.phaseStore.snapshot()
    const refreshedProcess = refreshedState.processes.find(item => item.id === processId)
    const refreshedSequence = refreshedProcess?.sequences.find(item => item.id === sequenceId)
    const refreshedPhase = refreshedSequence?.phases.find(item => item.id === phaseId)
    if (!refreshedPhase) throw new Error('Phase was not found')
    const targetAssetId =
      refreshedPhase.drawing.kind === 'assigned' ? refreshedPhase.drawing.assetId : undefined
    const hotSwitch = shouldHotSwitchPhase({
      loadedAssetId: this.loadedDrawingAssetId,
      targetAssetId,
      isLoading: this.isLoadingFile,
      hasPendingActivation: Boolean(this.pendingPhase)
    })
    this.phaseStore.activate(processId, sequenceId, phaseId)
    this.phaseStore.persist()
    this.phasePanel?.render({ revealActivePhase: revealInPhaseList })
    this.syncPhaseContextBar()
    if (hotSwitch) {
      this.pendingPhase = undefined
      this.resetPhaseRuntimeState(true)
      this.initializeDrawingDeviceStyles()
      if (!this.applyPhaseSnapshot(processId, sequenceId, phaseId)) {
        this.invalidateLoadedPhaseBinding()
        throw new Error('Unable to apply Phase state')
      }
      return
    }
    const token = activationToken
    this.pendingPhase = { processId, sequenceId, phaseId, token }
    if (refreshedPhase.drawing.kind === 'unassigned') {
      this.showEmptyWorkspaceDrawing()
      return
    }
    const drawing = refreshedState.drawingAssets[refreshedPhase.drawing.assetId]
    if (!drawing) {
      this.invalidateLoadedPhaseBinding()
      throw new Error('Drawing asset was not found')
    }
    const success = await this.openPhaseDrawing(drawing, loading)
    if (!loading.isCurrent()) return
    if (!success && this.pendingPhase?.token === token) {
      this.invalidateLoadedPhaseBinding()
      throw new Error(`Unable to open ${refreshedPhase.drawing.displayName}`)
    }
    if (success && token !== this.phaseActivationToken) {
      const currentState = this.phaseStore.snapshot()
      const currentProcess = currentState.processes.find(
        item => item.id === currentState.activeProcessId
      )
      const currentSequence = currentProcess?.sequences.find(
        item => item.id === currentProcess.activeSequenceId
      )
      const currentPhase = currentSequence?.phases.find(
        item => item.id === currentSequence.activePhaseId
      )
      if (!currentPhase || currentPhase.drawing.kind === 'unassigned') {
        this.showEmptyWorkspaceDrawing()
      }
      return
    }
    if (success && token === this.phaseActivationToken) {
      this.pendingPhase = undefined
      this.initializeDrawingDeviceStyles()
      if (!this.applyPhaseSnapshot(processId, sequenceId, phaseId)) {
        this.invalidateLoadedPhaseBinding()
        throw new Error('Unable to apply Phase state')
      }
    }
  }

  private async openPhaseDrawing(drawing: DrawingAssetRef, loading: WorkspaceLoadingTask) {
    const activationToken = this.phaseActivationToken
    const repository = this.phaseRepository
    const isCurrent = () => loading.isCurrent() && activationToken === this.phaseActivationToken && repository === this.phaseRepository
    await this.initialize()
    if (!isCurrent()) return false
    const open = async (work: () => Promise<boolean>) => {
      if (!isCurrent()) return false
      loading.setMessage(translate(this.appLocale, 'preparingDrawing'))
      const progress = AcApDocManager.instance.context.doc.database.events.openProgress
      const handoff = () => loading.handoff()
      progress.addEventListener(handoff)
      try {
        return await work()
      } finally {
        progress.removeEventListener(handoff)
      }
    }
    const options: AcApOpenDatabaseOptions = {
      minimumChunkSize: 1000,
      progressiveRendering: false,
      mode: AcEdOpenMode.Write,
      openViewMode: AcApOpenViewMode.Saved,
      sysVars: { lwdisplay: false }
    }
    if (drawing.kind === 'url') {
      const backendFileMatch = /^file:(\d+)$/.exec(drawing.id)
      if (backendFileMatch) {
        try {
          loading.setMessage(translate(this.appLocale, 'downloadingDrawing'))
          const pdiContent = await this.drawingLibraryRepository.getContent(
            backendFileMatch[1]
          )
          if (!isCurrent()) return false
          loading.setMessage(translate(this.appLocale, 'extractingDrawing'))
          await new Promise(resolve => setTimeout(resolve, 0))
          if (!isCurrent()) return false
          const extracted = await extractPdiArchive(pdiContent)
          if (!isCurrent()) return false
          loading.setMessage(translate(this.appLocale, 'preparingDrawing'))
          await new Promise(resolve => setTimeout(resolve, 0))
          if (!isCurrent()) return false
          useFlowConnectionDocument(extracted.flowConnectionJsonText)
          this.valveDebugFeature?.setGraphDocument(flowConnectionDocument)
          const success = await open(() => AcApDocManager.instance.openDocument(
            extracted.cadFileName,
            extracted.cadContent,
            options
          ))
          if (!isCurrent()) return false
          if (success) {
            selectFlowConnectionDocumentAndView(
              extracted.flowConnectionJsonText
            )
            this.tankOptions = readDocumentTanks(flowConnectionDocument, drawing.id)
            this.phasePanel?.render()
          }
          return success
        } catch (error) {
          log.error(`Failed to open PDI drawing ${drawing.id}:`, error)
          throw error
        }
      }
      const success = drawing.url
        ? await open(() => AcApDocManager.instance.openUrl(drawing.url!, options))
        : false
      if (!isCurrent()) return false
      if (success) selectFlowConnectionDocumentAndView()
      return success
    }
    if (drawing.kind === 'local') {
      const stored = await this.drawingAssetStore.get(drawing.id)
      if (!stored || !isCurrent()) return false
      const success = await open(() => AcApDocManager.instance.openDocument(
        stored.fileName,
        stored.content,
        options
      ))
      if (!isCurrent()) return false
      if (success) selectFlowConnectionDocumentAndView()
      return success
    }
    const cmd = new AcApQNewCmd()
    return open(async () => {
      await cmd.execute(AcApDocManager.instance.context)
      return isCurrent()
    })
  }

  private setupFileHandling() {
    this.fileInput.addEventListener('change', event => {
      const file = (event.target as HTMLInputElement).files?.[0]
      if (file) {
        void this.loadLocalFile(file)
      }
      this.fileInput.value = ''
    })
  }

  private resolveObjectIdByHandleKey(handleKey: string) {
    const db = AcApDocManager.instance.curDocument?.database
    if (!db) return undefined
    const entity = db.tables.blockTable.getEntityById(handleKey)
    return entity?.objectId
  }

  private getActivePresentationProfile(): PresentationProfile {
    const state = this.phaseStore.snapshot()
    return state.presentationProfile ?? createDefaultPresentationProfile()
  }

  private cacheDeviceFlowRuntime(policies: DeviceFlowRuntime['policies']) {
    const value: DeviceFlowRuntime = {
      policies,
      sourceKeys: new Set([...this.openHighlightPaths.values()].flatMap(path =>
        path.ownerHandleKey ? [path.ownerHandleKey] : []
      ))
    }
    this.flowRuntimeCache = { graph: flowGraphIndex, store: this.phaseStore, value }
    return value
  }

  private getDeviceFlowRuntime() {
    const cached = this.flowRuntimeCache
    if (cached?.graph === flowGraphIndex && cached.store === this.phaseStore) return cached.value
    return this.cacheDeviceFlowRuntime(resolveDeviceFlowPolicies(
      flowGraphIndex, this.getActivePresentationProfile(), [...this.valveDeviceStates.values()]
    ))
  }

  private getConfiguredDeviceMatch(
    handleKey: string,
    profile = this.getActivePresentationProfile()
  ) {
    return resolveConfiguredDeviceMatch(flowGraphIndex, handleKey, profile.devices)
  }

  private getDeviceStatePresentationContext(state: DeviceState, profile: PresentationProfile) {
    const match = this.getConfiguredDeviceMatch(state.key, profile)
    return match ? { ...state, deviceType: match.device.name } : state
  }

  private getHighlightHandleKeys(objectIds: Iterable<AcDbObjectId>) {
    return collectHighlightHandleKeys(objectIds, objectId =>
      handleKeysFromObjectId(objectId)
    )
  }

  private applyConfiguredValveState(
    handleKey: string,
    state: DeviceStateStyleDefinition,
    utilityId: string | undefined
  ) {
    if (this.highlightMode !== 'auto' || this.workspaceLoading.active ||
      this.isLoadingFile || this.pendingPhase) {
      log.warn('[DeviceFlow] Device state change blocked by highlight mode or loading state')
      this.showMessage('手动模式下无法更改设备状态，请先开启自动高亮', 'warning')
      return false
    }
    const ownerId = this.resolveObjectIdByHandleKey(handleKey)
    if (!ownerId) {
      log.warn('[DeviceFlow] Device entity is unavailable:', handleKey)
      this.showMessage('设备实体不存在，无法应用状态', 'error')
      return false
    }
    const device = this.getConfiguredDeviceMatch(handleKey)?.device
    if (!device || !device.states.some(candidate => candidate.id === state.id && candidate.enabled)) {
      log.warn('[DeviceFlow] Device or selected state is unavailable:', handleKey, state.id)
      this.showMessage('设备或状态配置已失效，请重新选择', 'error')
      return false
    }
    this.removeOpenHighlightRootsForIds(new Set([ownerId]))
    this.valveDeviceStates.set(ownerId, {
      key: handleKey,
      stateKey: state.key,
      deviceType: device.name,
      highlightStyleRefId: state.id
    })
    this.flowRuntimeCache = undefined
    this.recomputeOpenHighlightGroups(
      utilityId ? new Map([[handleKey, utilityId]]) : undefined,
      handleKey
    )
    this.captureLoadedPhaseState()
    return true
  }

  private removeOpenHighlightRootsForIds(ids: ReadonlySet<AcDbObjectId>) {
    let removedHighlight = false
    ids.forEach(id => {
      const roots = this.openHighlightRoots.get(id)
      if (!roots) return
      roots.forEach(root => {
        root.removeFromParent()
        this.disposePreviewRoot(root)
      })
      this.openHighlightRoots.delete(id)
      removedHighlight = true
    })
    if (removedHighlight) {
      AcApDocManager.instance.curView.isDirty = true
    }
    return removedHighlight
  }

  private recomputeOpenHighlightGroups(
    utilitySelections?: ReadonlyMap<string, string>,
    activeKey?: string
  ) {
    if (this.highlightMode === 'manual') {
      this.syncOpenHighlightRoots()
      this.notifyInvalidDeviceStates()
      this.valveDebugFeature?.refreshFlowState({ recompute: false })
      return
    }
    const profile = this.getActivePresentationProfile()
    const result = calculateAutomaticFlowPaths(
      flowGraphIndex,
      profile,
      [...this.valveDeviceStates.values()],
      [...this.openHighlightPaths.values()],
      {
        idPrefix: `flow-${this.loadedPhase?.phaseId ?? 'runtime'}`,
        name: this.appLocale === 'zh' ? '连通流路' : 'Connected flow',
        utilitySelections
      }
    )
    this.openHighlightGroups.clear()
    this.openHighlightConnections.clear()
    this.openHighlightPaths.clear()
    result.paths.forEach(path => {
      const ids = new Set(path.handleKeys.flatMap(key => {
        const id = this.resolveObjectIdByHandleKey(key)
        return id === undefined ? [] : [id]
      }))
      const ownerId = path.ownerHandleKey
        ? this.resolveObjectIdByHandleKey(path.ownerHandleKey)
        : ids.values().next().value
      if (ownerId === undefined) {
        log.warn('[DeviceFlow] Flow owner is unavailable; saved data is retained:', path.id)
        return
      }
      this.openHighlightGroups.set(ownerId, ids)
      this.openHighlightPaths.set(ownerId, path)
      this.openHighlightConnections.set(ownerId, new Set(
        path.handleKeys.filter(key => key !== path.ownerHandleKey)
          .map(key => Number.parseInt(key, 16))
      ))
    })
    this.cacheDeviceFlowRuntime(result.policies)
    result.diagnostics.forEach(diagnostic => log.warn('[DeviceFlow]', diagnostic))
    this.notifyInvalidDeviceStates(profile)
    if (result.diagnostics.some(item => item.kind === 'missing-utility')) {
      this.showMessage(
        this.appLocale === 'zh'
          ? '没有已启用的 Utility，已应用设备状态但未创建流路高亮'
          : 'No enabled Utility. The device state was applied without a flow highlight.',
        'error'
      )
    }
    this.syncOpenHighlightRoots()
    this.valveDebugFeature?.refreshFlowState({ activeKey })
  }

  private notifyInvalidDeviceStates(
    profile = this.getActivePresentationProfile(),
    deviceStates: readonly DeviceState[] = [...this.valveDeviceStates.values()],
    phaseId = this.loadedPhase?.phaseId ?? 'runtime'
  ) {
    if (this.deviceStateWarningNotifications.update(
      `${this.activeProjectId ?? 'local'}:${phaseId}`, profile,
      deviceStates.map(state => this.getDeviceStatePresentationContext(state, profile))
    )) {
      showWarningToast(translateUiText(this.appLocale, '部分设备状态引用失效，相关流路已阻断'))
    }
  }

  private syncOpenHighlightRoots(affectedIds?: ReadonlySet<AcDbObjectId>) {
    const view = AcApDocManager.instance.curView
    const layout = view.cadScene.activeLayout
    if (!layout) return

    const desiredIds = affectedIds
      ? new Set([...affectedIds].filter(id => {
        if (this.valveDeviceStates.has(id)) return true
        const handleKey = this.getManualHighlightHandleKey(id)
        if (handleKey && this.manualCorrections.getAddition(handleKey)) return true
        for (const group of this.openHighlightGroups.values()) {
          if (group.has(id)) return true
        }
        return false
      }))
      : this.getReferencedOpenHighlightIds()
    const idsToRemove = findStaleHighlightRootIds(
      affectedIds ?? this.openHighlightRoots.keys(),
      desiredIds
    )
    let changedHighlight = false

    idsToRemove.forEach(id => {
      const roots = this.openHighlightRoots.get(id)
      if (!roots) return

      roots.forEach(root => {
        root.removeFromParent()
        this.disposePreviewRoot(root)
      })
      this.openHighlightRoots.delete(id)
      changedHighlight = true
    })

    const profile = this.getActivePresentationProfile()
    desiredIds.forEach(id => {
      const desiredLayers = this.resolveHighlightLayersForObjectId(id, profile)
      const roots = this.openHighlightRoots.get(id) ?? new Map<string, PreviewRoot>()
      const desiredLayerIds = new Set(desiredLayers.map(layer => layer.id))

      roots.forEach((root, layerId) => {
        if (desiredLayerIds.has(layerId)) return
        root.removeFromParent()
        this.disposePreviewRoot(root)
        roots.delete(layerId)
        changedHighlight = true
      })

      desiredLayers.forEach(layer => {
        let root = roots.get(layer.id)
        if (!root) {
          const createdRoot = layer.kind === 'device-warning'
            ? this.createHighlightBoundsFrame(id, layer.style, true)
            : layout.createEntityPreviewRoot([id], {
              missingEntity: 'skip'
            }) as PreviewRoot | null
          if (!createdRoot) return

          root = createdRoot
          root.name = `SelectionOpenHighlight:${layer.id}`
          if (layer.kind !== 'device-warning') {
            upgradePreviewWideLines(root, layer.style, view.width, view.height)
          }
          ; (layout.internalObject as LayoutObjectHost).add(root)
          roots.set(layer.id, root)
          changedHighlight = true
        }
        if (this.applyOpenHighlightStyle(root, layer)) changedHighlight = true
      })

      if (roots.size > 0) {
        this.openHighlightRoots.set(id, roots)
      } else {
        this.openHighlightRoots.delete(id)
      }
    })

    if (changedHighlight) {
      view.isDirty = true
    }
  }

  private getReferencedOpenHighlightIds() {
    const ids = new Set<AcDbObjectId>()
    this.openHighlightGroups.forEach(group => {
      group.forEach(id => ids.add(id))
    })
    this.valveDeviceStates.forEach((_, id) => ids.add(id))
    this.manualCorrections.additionHandleKeys.forEach(handleKey => {
      const objectId = this.resolveObjectIdByHandleKey(handleKey)
      if (objectId !== undefined) ids.add(objectId)
    })
    return ids
  }

  private createHighlightBoundsFrame(
    objectId: AcDbObjectId,
    style: ResolvedEntityPresentation,
    warning = false
  ): PreviewRoot | null {
    const view = AcApDocManager.instance.curView
    const bounds = view.cadScene.activeLayout?.computeEntityPreviewBounds2d([objectId], 1)
    if (!bounds || ![
      bounds.min.x, bounds.min.y, bounds.max.x, bounds.max.y
    ].every(Number.isFinite) ||
      bounds.max.x < bounds.min.x || bounds.max.y < bounds.min.y) {
      log.warn('[ManualHighlight] Unable to create device bounds marker:', objectId)
      return null
    }
    const geometry = new LineSegmentsGeometry()
    geometry.setPositions(buildHighlightBoundsMarkerPositions(bounds, warning))
    const material = new LineMaterial({
      color: style.color,
      linewidth: style.lineWidthPx,
      opacity: style.opacity,
      transparent: style.opacity < 1,
      depthTest: false,
      depthWrite: false
    })
    material.resolution.set(Math.max(1, view.width), Math.max(1, view.height))
    const frame = new LineSegments2(geometry, material)
    frame.userData.disposeGeometryOnRemove = true
    return frame
  }

  private getHighlightStyleDraft(): HighlightStyleDraft {
    return { presentationProfile: this.getActivePresentationProfile() }
  }

  private initializeDrawingDeviceStyles() {
    try {
      const result = initializeDefaultDeviceStyles(
        flowConnectionDocument,
        this.getActivePresentationProfile()
      )
      if (!result?.addedStates.length) return
      this.phaseStore.updatePresentationProfile(result.profile)
      this.flowRuntimeCache = undefined
      if (this.activeProjectId !== undefined) {
        this.projectPresentationProfiles.set(this.activeProjectId, clonePresentationProfile(result.profile))
      }
      this.phaseStore.persist()
      this.syncPhaseContextBar()
      this.showMessage('已生成默认设备样式，尚未保存到后台', 'success')
    } catch (error) {
      log.error('Failed to initialize default device styles:', error)
      this.showMessage('默认设备样式生成失败', 'error')
    }
  }

  private openHighlightStyleDialog() {
    const value = this.getHighlightStyleDraft()
    const projectId = this.activeProjectId
    const repository = this.phaseRepository
    const drawing = flowConnectionDocument
    document.querySelector('.highlight-style-modal')?.remove()
    const dialog = new HighlightStyleDialog({
      value,
      getLocale: () => this.appLocale,
      getDrawingDocument: () => projectId === this.activeProjectId &&
        repository === this.phaseRepository && drawing === flowConnectionDocument &&
        this.loadedPhase && !this.pendingPhase && !this.isLoadingFile && drawing.Areas?.length
        ? drawing
        : undefined,
      onApply: draft => {
        if (projectId !== this.activeProjectId || repository !== this.phaseRepository) {
          throw new Error('Project changed while editing styles')
        }
        return this.savePresentationProfile(draft.presentationProfile)
      },
      onClose: () => undefined
    })
    dialog.open()
  }

  private async savePresentationProfile(profile: PresentationProfile) {
    const projectId = this.activeProjectId
    const repository = this.phaseRepository
    const loadedPhase = this.loadedPhase
    this.phaseSaveState.beginStyles()
    let failed = false
    try {
      profile = clonePresentationProfile(profile)
      if (!profile.defaultStyleSeed || profile.defaultStyleSeed.status === 'pending') {
        profile.defaultStyleSeed = { status: 'configured' }
      }
      const normalizedProfile = normalizePresentationProfile(profile)
      if (projectId !== undefined) {
        const presentationProfile = toPersistedPresentationProfile(
          normalizedProfile
        )
        const jsonData = JSON.stringify({ presentationProfile })
        console.log(
          '[PresentationProfile] Payload prepared for backend / 已准备好提交后台的表现配置：',
          presentationProfile
        )
        this.syncPhaseContextBar()
        const previous = this.presentationSaveTask ?? Promise.resolve()
        const task = previous.catch(() => undefined).then(() =>
          this.processAssistantProjectApi.saveStyle(projectId, jsonData)
        )
        this.presentationSaveTask = task
        await task
        if (this.presentationSaveTask === task) this.presentationSaveTask = undefined
        if (projectId === this.activeProjectId && this.phaseRepository === repository) {
          this.phaseSaveState.acceptStyles(presentationProfile)
        }
      }
      if (projectId !== this.activeProjectId || repository !== this.phaseRepository) return
      const previousProfile = this.getActivePresentationProfile()
      const rulesChanged = haveFlowRulesChanged(previousProfile, normalizedProfile)
      this.phaseStore.updatePresentationProfile(normalizedProfile)
      if (rulesChanged) this.flowRuntimeCache = undefined
      if (projectId !== undefined) {
        this.projectPresentationProfiles.set(
          projectId,
          clonePresentationProfile(normalizedProfile)
        )
      }
      this.phaseStore.persist()
      if (loadedPhase && loadedPhase === this.loadedPhase &&
        rulesChanged) {
        this.recomputeOpenHighlightGroups()
        this.captureLoadedPhaseState()
      } else {
        this.syncOpenHighlightRoots()
        this.notifyInvalidDeviceStates(normalizedProfile)
        this.valveDebugFeature?.refreshFlowState()
      }
      this.phasePanel?.render()
      this.showMessage('高亮样式已保存', 'success')
    } catch (error) {
      failed = true
      log.error('Failed to save highlight styles:', error)
      this.showMessage('高亮样式保存失败', 'error')
      throw error
    } finally {
      if (this.phaseRepository === repository) this.phaseSaveState.finishStyles(failed)
      this.syncPhaseContextBar()
    }
  }

  private captureFlowPaths(): FlowStateSnapshot['flowPaths'] {
    if (!this.loadedPhase) return []
    return [...this.openHighlightPaths.values()].map(flowPath => ({
      ...flowPath,
      handleKeys: [...flowPath.handleKeys]
    }))
  }

  private captureActiveFlowPathId() {
    return this.activeFlowPathId &&
      [...this.openHighlightPaths.values()].some(
        flowPath => flowPath.id === this.activeFlowPathId
      )
      ? this.activeFlowPathId
      : undefined
  }

  private captureDeviceStates(): Record<string, DeviceState> | undefined {
    const entries = [...this.valveDeviceStates.values()].map(deviceState => [
      deviceState.key,
      { ...deviceState }
    ] as const)
    return entries.length > 0 ? Object.fromEntries(entries) : undefined
  }

  private captureTextNotes(currentNotes: PhaseSnapshot['textNotes'] = []) {
    if (!this.loadedPhase) return []
    const db = AcApDocManager.instance.curDocument.database
    const annotationLayer = new AcApAnnotation(db).getAnnotationLayer()
    const existingById = new Map(
      (currentNotes ?? []).map(note => [note.id, note])
    )
    return [...db.tables.blockTable.modelSpace.newIterator()]
      .filter(entity => entity instanceof AcDbMText && entity.layer === annotationLayer)
      .map(entity => {
        const mtext = entity as AcDbMText
        const id = this.phaseTextNoteIds.get(mtext.objectId) ??
          globalThis.crypto?.randomUUID?.() ?? `text-note-${mtext.objectId}`
        const previous = existingById.get(id)
        const createdAt = this.phaseTextNoteCreatedAt.get(mtext.objectId) ??
          previous?.createdAt ?? new Date().toISOString()
        this.phaseTextNoteIds.set(mtext.objectId, id)
        this.phaseTextNoteCreatedAt.set(mtext.objectId, createdAt)
        return {
          id,
          contents: mtext.contents,
          location: { ...mtext.location },
          width: mtext.width,
          height: mtext.height,
          attachmentPoint: mtext.attachmentPoint as unknown as PhaseSnapshot['textNotes'] extends Array<infer Note>
            ? Note extends { attachmentPoint: infer AttachmentPoint }
            ? AttachmentPoint
            : never
            : never,
          lineSpacingFactor: mtext.lineSpacingFactor,
          visible: true,
          createdAt,
          updatedAt: previous &&
            previous.contents === mtext.contents &&
            JSON.stringify(previous.location) === JSON.stringify(mtext.location)
            ? previous.updatedAt
            : new Date().toISOString()
        }
      })
  }

  private clearPhaseTextNotes() {
    const db = AcApDocManager.instance.curDocument.database
    const annotationLayer = new AcApAnnotation(db).getAnnotationLayer()
    for (const entity of [...db.tables.blockTable.modelSpace.newIterator()]) {
      if (entity instanceof AcDbMText && entity.layer === annotationLayer) {
        const objectId = entity.objectId
        entity.erase()
        this.phaseTextNoteIds.delete(objectId)
        this.phaseTextNoteCreatedAt.delete(objectId)
      }
    }
  }

  private restoreTextNotes(
    phaseId: string,
    notes: NonNullable<PhaseSnapshot['textNotes']>
  ) {
    const db = AcApDocManager.instance.curDocument.database
    const annotationLayer = new AcApAnnotation(db).getAnnotationLayer()
    log.info('[PhasePidOverlay] Restoring text notes:', {
      phaseId,
      count: notes.length,
      ids: notes.map(note => note.id)
    })
    notes.forEach(note => {
      const mtext = new AcDbMText()
      mtext.layer = annotationLayer
      mtext.location = { ...note.location }
      mtext.contents = note.contents
      mtext.width = note.width
      if (note.height !== undefined) mtext.height = note.height
      if (note.lineSpacingFactor !== undefined) {
        mtext.lineSpacingFactor = note.lineSpacingFactor
      }
      mtext.attachmentPoint = note.attachmentPoint as unknown as typeof mtext.attachmentPoint
      db.tables.blockTable.modelSpace.appendEntity(mtext)
      this.phaseTextNoteIds.set(mtext.objectId, note.id)
      this.phaseTextNoteCreatedAt.set(mtext.objectId, note.createdAt)
    })
    if (notes.length > 0) {
      AcApDocManager.instance.curView.isDirty = true
    }
  }

  private resolveHighlightLayersForObjectId(
    objectId: AcDbObjectId,
    profile: PresentationProfile
  ): FlowHighlightLayer[] {
    const savedDeviceState = this.valveDeviceStates.get(objectId)
    const deviceState = savedDeviceState
      ? this.getDeviceStatePresentationContext(savedDeviceState, profile)
      : undefined
    const handleKey = this.getManualHighlightHandleKey(objectId)
    return resolveFlowHighlightLayers(
      profile,
      this.getAutomaticFlowPathsForObject(objectId),
      deviceState,
      undefined,
      this.activeFlowPathId,
      {
        addition: handleKey ? this.manualCorrections.getAddition(handleKey) : undefined,
        excluded: handleKey ? this.manualCorrections.isExcluded(handleKey) : false
      }
    )
  }

  private removeOpenHighlight(ids?: AcDbObjectId[]) {
    const idsToRemove = ids ?? [...this.openHighlightRoots.keys()]
    let removedHighlight = false

    if (!ids) {
      this.flowRuntimeCache = undefined
      this.openHighlightGroups.clear()
      this.openHighlightConnections.clear()
      this.openHighlightPaths.clear()
      this.activeFlowPathId = undefined
      this.valveDeviceStates.clear()
    }

    idsToRemove.forEach(id => {
      if (this.removeOpenHighlightRootsForIds(new Set([id]))) {
        removedHighlight = true
      }
    })

    if (removedHighlight) {
      AcApDocManager.instance.curView.isDirty = true
    }
  }

  private captureLoadedPhaseState() {
    if (!this.loadedPhase) return
    const currentPhase = this.phaseStore
      .snapshot()
      .processes.find(process => process.id === this.loadedPhase?.processId)
      ?.sequences.find(
        sequence => sequence.id === this.loadedPhase?.sequenceId
      )
      ?.phases.find(phase => phase.id === this.loadedPhase?.phaseId)
    if (!currentPhase) return
    const capturedFlowPaths = this.captureFlowPaths()
    const retainedFlowPaths = retainUnresolvedFlowPaths(
      currentPhase.flowState.flowPaths,
      handleKey => this.resolveObjectIdByHandleKey(handleKey) != null
    )
    const capturedDeviceStates = this.captureDeviceStates() ?? {}
    const textNotes = this.captureTextNotes(currentPhase.textNotes)
    const retainedDeviceStates = Object.fromEntries(
      Object.entries(currentPhase.flowState.deviceStates ?? {}).filter(
        ([, deviceState]) =>
          this.resolveObjectIdByHandleKey(deviceState.key) == null
      )
    )
    const deviceStates = {
      ...retainedDeviceStates,
      ...capturedDeviceStates
    }
    const flowPathsById = new Map<string, FlowPathStatus>()
    retainedFlowPaths.concat(capturedFlowPaths).forEach(flowPath => {
      const previous = flowPathsById.get(flowPath.id)
      flowPathsById.set(flowPath.id, {
        ...flowPath,
        handleKeys: [...new Set([...(previous?.handleKeys ?? []), ...flowPath.handleKeys])]
      })
    })
    const flowPaths = [...flowPathsById.values()].filter(flowPath => flowPath.handleKeys.length > 0)
    const manualCorrections = this.manualCorrections.snapshot()
    const nextState = {
      flowState: {
        flowPaths,
        ...(this.captureActiveFlowPathId()
          ? { activeFlowPathId: this.captureActiveFlowPathId() }
          : {}),
        ...(Object.keys(deviceStates).length > 0
          ? { deviceStates }
          : {})
      },
      textNotes,
      ...(currentPhase.manualCorrections ||
        manualCorrections.additions.length > 0 || manualCorrections.exclusions.length > 0
        ? { manualCorrections }
        : {})
    }
    const stateChanged =
      JSON.stringify(currentPhase.flowState) !==
      JSON.stringify(nextState.flowState) ||
      JSON.stringify(currentPhase.textNotes ?? []) !==
      JSON.stringify(nextState.textNotes) ||
      JSON.stringify(currentPhase.manualCorrections ?? { additions: [], exclusions: [] }) !==
      JSON.stringify(manualCorrections)
    if (!stateChanged) return
    this.phaseStore.updatePhaseState(
      this.loadedPhase.processId,
      this.loadedPhase.sequenceId,
      this.loadedPhase.phaseId,
      nextState
    )
    if (!this.phaseStore.persist()) {
      this.showMessage(
        translateUiText(this.appLocale, '阶段本地保存失败，请保存到后台'),
        'error'
      )
    }
    this.scheduleBackendPhaseSave(
      this.loadedPhase.processId,
      this.loadedPhase.sequenceId,
      this.loadedPhase.phaseId
    )
    this.phasePanel?.render()
    this.syncPhaseContextBar()
  }

  private scheduleBackendPhaseSave(
    processId: string,
    sequenceId: string,
    phaseId: string
  ): void {
    const repository = this.phaseRepository
    if (!repository) return
    this.cancelBackendPhaseSave(phaseId)
    const timer = window.setTimeout(async () => {
      this.backendPhaseSaveTimers.delete(phaseId)
      try {
        await this.saveBackendPhase(processId, sequenceId, phaseId)
      } catch (error) {
        log.error('Failed to save backend Phase state:', error)
        this.showMessage(
          translate(this.appLocale, 'phaseSaveFailed'),
          'error'
        )
      }
    }, 300)
    this.backendPhaseSaveTimers.set(phaseId, timer)
  }

  private async saveBackendPhase(
    processId: string,
    sequenceId: string,
    phaseId: string
  ): Promise<void> {
    const repository = this.phaseRepository
    if (!repository) throw new Error('Phase repository is not initialized')
    const sequence = this.phaseStore
      .snapshot()
      .processes.find(process => process.id === processId)
      ?.sequences.find(item => item.id === sequenceId)
    const phaseIndex = sequence?.phases.findIndex(item => item.id === phaseId)
    const phase =
      phaseIndex !== undefined && phaseIndex >= 0
        ? sequence?.phases[phaseIndex]
        : undefined
    if (!phase || phaseIndex === undefined) {
      throw new Error(`Phase ${phaseId} was not found`)
    }
    const previous = this.phaseSaveTasks.get(phaseId) ?? Promise.resolve()
    this.phaseSaveState.begin(phaseId)
    this.syncPhaseContextBar()
    const task = previous.catch(() => undefined).then(async () => {
      await repository.updatePhaseContent(sequenceId, phase)
      if (this.phaseRepository === repository) this.phaseSaveState.accept(phase, phaseIndex + 1)
    }).catch(error => {
      if (this.phaseRepository === repository) this.phaseSaveState.finish(phaseId, true)
      throw error
    }).then(() => {
      if (this.phaseRepository === repository) this.phaseSaveState.finish(phaseId)
    }).finally(() => {
      if (this.phaseSaveTasks.get(phaseId) === task) this.phaseSaveTasks.delete(phaseId)
      this.syncPhaseContextBar()
    })
    this.phaseSaveTasks.set(phaseId, task)
    await task
  }

  private cancelBackendPhaseSave(phaseId: string): void {
    const timer = this.backendPhaseSaveTimers.get(phaseId)
    if (timer === undefined) return
    window.clearTimeout(timer)
    this.backendPhaseSaveTimers.delete(phaseId)
  }

  private applyPendingPhaseState(): boolean {
    const pending = this.pendingPhase
    if (!pending || pending.token !== this.phaseActivationToken) return false
    const applied = this.applyPhaseSnapshot(
      pending.processId,
      pending.sequenceId,
      pending.phaseId
    )
    if (applied) this.pendingPhase = undefined
    return applied
  }

  private applyPhaseSnapshot(
    processId: string,
    sequenceId: string,
    phaseId: string
  ): boolean {
    const state = this.phaseStore.snapshot()
    const process = state.processes.find(item => item.id === processId)
    const sequence = process?.sequences.find(
      item => item.id === sequenceId
    )
    const phase = sequence?.phases.find(item => item.id === phaseId)
    if (!phase) return false
    this.flowRuntimeCache = undefined
    this.clearPhaseTextNotes()
    const styleWarnings = findPhaseOverlayStyleWarnings(
      state.presentationProfile,
      phase.flowState.flowPaths,
      phase.flowState.deviceStates,
      phase.manualCorrections
    )
    if (styleWarnings.length > 0) {
      styleWarnings.forEach(warning => {
        log.warn('[PhasePidOverlay] Missing style reference:', warning)
      })
      if (styleWarnings.some(warning =>
        warning.kind === 'missing-flow-style' || warning.kind === 'missing-manual-style')) {
        this.showMessage(
          '部分高亮样式引用不存在，已使用默认样式。',
          'warning'
        )
      }
    }

    Object.values(phase.flowState.deviceStates ?? {}).forEach(deviceState => {
      log.info('[PhasePidOverlay] Looking for valve:', {
        phaseId,
        handleKey: deviceState.key,
        deviceType: deviceState.deviceType,
        stateKey: deviceState.stateKey,
        highlightStyleRefId: deviceState.highlightStyleRefId
      })
      const ownerId = this.resolveObjectIdByHandleKey(deviceState.key)
      if (!ownerId) {
        log.warn('[PhasePidOverlay] Valve not found:', {
          phaseId,
          handleKey: deviceState.key,
          deviceType: deviceState.deviceType,
          stateKey: deviceState.stateKey
        })
        return
      }
      const configuredState = resolveDeviceStateDefinition(
        state.presentationProfile,
        this.getDeviceStatePresentationContext(deviceState, state.presentationProfile)
      )?.state
      if (!configuredState && deviceState.deviceType && deviceState.stateKey) {
        log.warn('[PhasePidOverlay] Unable to resolve device state:', {
          handleKey: deviceState.key,
          deviceType: deviceState.deviceType,
          stateKey: deviceState.stateKey
        })
      }
      log.info('[PhasePidOverlay] Restored valve:', {
        phaseId,
        handleKey: deviceState.key,
        stateKey: deviceState.stateKey,
        color: configuredState
          ? `#${configuredState.color.toString(16).padStart(6, '0').toUpperCase()}`
          : undefined,
        colorValue: configuredState?.color
      })
      this.valveDeviceStates.set(ownerId, { ...deviceState })
    })
    this.activeFlowPathId = phase.flowState.activeFlowPathId
    const missingAutomaticHandles = new Set<string>()
    phase.flowState.flowPaths.forEach(flowPath => {
      const ids = flowPath.handleKeys.flatMap(handleKey => {
        const id = this.resolveObjectIdByHandleKey(handleKey)
        if (id === undefined) missingAutomaticHandles.add(handleKey)
        return id === undefined ? [] : [id]
      })
      const ownerId = flowPath.ownerHandleKey
        ? this.resolveObjectIdByHandleKey(flowPath.ownerHandleKey)
        : ids[0]
      if (ownerId === undefined) {
        if (flowPath.ownerHandleKey) missingAutomaticHandles.add(flowPath.ownerHandleKey)
        log.warn('[PhasePidOverlay] Automatic flow owner is unavailable; record retained:', flowPath.id)
        return
      }
      this.openHighlightConnections.set(ownerId, new Set())
      this.openHighlightGroups.set(ownerId, new Set(ids))
      this.openHighlightPaths.set(ownerId, {
        ...flowPath,
        handleKeys: [...flowPath.handleKeys]
      })
    })
    if (missingAutomaticHandles.size > 0) {
      log.warn('[PhasePidOverlay] Unresolved automatic handles retained:', [...missingAutomaticHandles])
      this.showMessage(translateUiText(this.appLocale, '部分自动流路对象不存在，记录已保留'), 'warning')
    }
    const manualCorrections = enrichManualHighlightDeviceStates(
      phase.manualCorrections,
      handleKey => this.getConfiguredDeviceMatch(handleKey, state.presentationProfile)?.device
    )
    this.manualCorrections.restore(manualCorrections)
    const missingManualHandles = [
      ...this.manualCorrections.additionHandleKeys,
      ...this.manualCorrections.snapshot().exclusions
    ].filter(handleKey => this.resolveObjectIdByHandleKey(handleKey) === undefined)
    if (missingManualHandles.length > 0) {
      log.warn('[ManualHighlight] Unresolved correction handles retained:', missingManualHandles)
      this.showMessage(
        translateUiText(this.appLocale, '部分人工修正对象不存在，记录已保留'),
        'warning'
      )
    }
    this.syncOpenHighlightRoots()
    this.valveDebugFeature?.refreshFlowState({ recompute: false })
    this.restoreTextNotes(phaseId, phase.textNotes ?? [])
    this.loadedPhase = {
      processId,
      sequenceId,
      phaseId
    }
    this.notifyInvalidDeviceStates(
      state.presentationProfile, Object.values(phase.flowState.deviceStates ?? {}), phaseId
    )
    this.loadedDrawingAssetId =
      phase.drawing.kind === 'assigned' ? phase.drawing.assetId : undefined
    document.title = `${phase.drawing.kind === 'assigned'
      ? phase.drawing.displayName
      : '未关联图纸'
      } · ${phase.name}`
    if (manualCorrections !== phase.manualCorrections) this.captureLoadedPhaseState()
    this.phasePanel?.render()
    this.syncPhaseContextBar()
    return true
  }

  private applyOpenHighlightStyle(root: PreviewRoot, layer: FlowHighlightLayer) {
    return this.phasePresentationController.apply(
      root as unknown as Parameters<PhasePresentationController['apply']>[0],
      layer.style,
      layer.renderOrder
    )
  }

  private disposePreviewRoot(root: PreviewRoot) {
    this.phasePresentationController.forget(
      root as unknown as Parameters<PhasePresentationController['forget']>[0]
    )
    root.traverse(object => {
      if (this.hasObjectMaterial(object)) {
        const material = object.material
        if (Array.isArray(material)) {
          material.forEach(item => item.dispose())
        } else {
          material.dispose()
        }
      }
      if (this.hasDisposablePreviewGeometry(object)) {
        object.geometry.dispose()
      }
    })
    root.clear()
  }

  private hasObjectMaterial(
    object: PreviewObject
  ): object is PreviewObject & {
    material: PreviewMaterial | PreviewMaterial[]
  } {
    return object.material != null
  }

  private hasDisposablePreviewGeometry(
    object: PreviewObject
  ): object is PreviewObject & { geometry: PreviewGeometry } {
    return (
      object.geometry != null &&
      object.userData.disposeGeometryOnRemove === true
    )
  }

  private setupPredefinedFileActions() {
    this.predefinedButtons.forEach(button => {
      button.addEventListener('click', () => {
        const url = button.dataset.fileUrl
        if (!url) return
        this.predefinedButtons.forEach(item => item.classList.remove('active'))
        button.classList.add('active')
        this.updateFileSidebarSubtitle(button.textContent?.trim() || '')
        this.setFileSidebarExpanded(false)
        void this.loadPredefinedFile(url)
      })
    })
  }

  private setupMobileSidebar() {
    const fileSidebar = this.fileSidebar
    const fileSidebarBody = this.fileSidebarBody
    const fileSidebarToggle = this.fileSidebarToggle

    if (!fileSidebar || !fileSidebarBody || !fileSidebarToggle) {
      return
    }

    fileSidebarToggle.addEventListener('click', () => {
      this.setFileSidebarExpanded(!this.isFileSidebarOpen())
    })

    document.addEventListener('pointerdown', event => {
      if (!this.isMobileLayout() || !this.isFileSidebarOpen()) {
        return
      }

      const target = event.target
      if (!(target instanceof Node)) return
      if (
        fileSidebarToggle.contains(target) ||
        fileSidebarBody.contains(target)
      ) {
        return
      }
      this.setFileSidebarExpanded(false)
    })

    window.addEventListener('resize', () => {
      const view = AcApDocManager.instance.curView
      if (view) {
        this.phasePresentationController.resize(view.width, view.height)
        view.isDirty = true
      }
      this.valveDebugFeature?.resize()
      if (!this.isMobileLayout()) {
        this.setFileSidebarExpanded(false)
        return
      }
      if (this.isFileSidebarOpen()) {
        this.positionMobileFilePopover()
      }
    })
  }

  private isMobileLayout() {
    return isCompactUiLayout()
  }

  private isFileSidebarOpen(): boolean {
    if (!this.fileSidebar || !this.fileSidebarBody) return false

    return this.isMobileLayout()
      ? this.fileSidebarBody.classList.contains('file-sidebar-popover')
      : this.fileSidebar.classList.contains('expanded')
  }

  private setFileSidebarExpanded(expanded: boolean) {
    if (!this.fileSidebar || !this.fileSidebarBody || !this.fileSidebarToggle) {
      return
    }

    if (this.isMobileLayout()) {
      this.fileSidebar.classList.toggle('expanded', expanded)
      this.fileSidebarToggle.setAttribute('aria-expanded', String(expanded))
      this.fileSidebarBody.classList.toggle('file-sidebar-popover', expanded)
      if (expanded) {
        this.positionMobileFilePopover()
      } else {
        this.fileSidebarBody.style.top = ''
        this.fileSidebarBody.style.maxHeight = ''
      }
      return
    }

    this.fileSidebar.classList.toggle('expanded', expanded)
    this.fileSidebarToggle.setAttribute('aria-expanded', String(expanded))
  }

  private positionMobileFilePopover() {
    if (!this.fileSidebarBody || !this.fileSidebarToggle) return

    const rect = this.fileSidebarToggle.getBoundingClientRect()
    const gap = 4
    const viewportInset = 8
    const top = rect.bottom + gap
    const maxHeight = Math.max(
      120,
      Math.min(
        window.innerHeight * 0.5,
        360,
        window.innerHeight - top - viewportInset
      )
    )

    this.fileSidebarBody.style.top = `${top}px`
    this.fileSidebarBody.style.maxHeight = `${maxHeight}px`
  }

  private updateFileSidebarSubtitle(label: string) {
    if (!this.fileSidebarSubtitle) return

    this.fileSidebarSubtitle.textContent = label || translateUiText(this.appLocale, 'Tap to browse sample files')
  }

  private async loadLocalFile(file: File) {
    await this.initialize()

    const fileName = file.name.toLowerCase()
    if (!fileName.endsWith('.dxf') && !fileName.endsWith('.dwg')) {
      this.showMessage('Please select a DXF or DWG file', 'error')
      return
    }

    this.captureLoadedPhaseState()
    this.invalidateLoadedPhaseBinding()

    try {
      const fileContent = await this.readFile(file)
      const options: AcApOpenDatabaseOptions = {
        minimumChunkSize: 1000,
        progressiveRendering: true,
        mode: AcEdOpenMode.Write,
        openViewMode: AcApOpenViewMode.Saved,
        sysVars: {
          lwdisplay: false
        }
      }

      const success = await AcApDocManager.instance.openDocument(
        file.name,
        fileContent,
        options
      )

      if (success) {
        selectFlowConnectionDocumentAndView()
        this.predefinedButtons.forEach(item => item.classList.remove('active'))
        this.updateFileSidebarSubtitle('Tap to browse sample files')
        this.showMessage(`Successfully loaded: ${file.name}`, 'success')
      } else {
        this.showMessage(`Failed to load: ${file.name}`, 'error')
      }
    } catch (error) {
      log.error('Error loading file:', error)
      this.showMessage(`Error loading file: ${error}`, 'error')
    } finally {
      this.finishLoadingState()
    }
  }

  private async loadPredefinedFile(url: string) {
    await this.initialize()
    this.captureLoadedPhaseState()
    this.invalidateLoadedPhaseBinding()

    try {
      const options: AcApOpenDatabaseOptions = {
        minimumChunkSize: 1000,
        progressiveRendering: true,
        mode: AcEdOpenMode.Write,
        openViewMode: AcApOpenViewMode.Saved
      }

      const success = await AcApDocManager.instance.openUrl(url, options)

      if (success) {
        const fileName = this.getFileNameFromUrl(url)
        this.showMessage(`Successfully loaded: ${fileName}`, 'success')
      } else {
        this.showMessage(
          `Failed to load: ${this.getFileNameFromUrl(url)}`,
          'error'
        )
      }
    } catch (error) {
      log.error('Error loading predefined file:', error)
      this.showMessage(`Error loading file: ${error}`, 'error')
    } finally {
      this.finishLoadingState()
    }
  }

  private onFileOpened() {
    this.tankLocator.stop()
    this.tankOptions = []
    this.phasePanel?.resetTankSelection()
    this.phasePanel?.render()
    this.hasOpenedFile = true
    this.resetPhaseRuntimeState()
    this.hideDisplayRasterLayer()
    this.valveDebugFeature?.attach()
    this.brushHighlightFeature?.attach()
    this.setDrawingBackground(true)
    this.updateEmptyStateVisibility()
    this.updateDevToolbarLabels()
  }

  private hideDisplayRasterLayer() {
    const document = AcApDocManager.instance.curDocument
    const layer = document?.database.tables.layerTable.getAt(
      PHI_RASTER_LAYER_NAME
    )
    if (!document || !layer || layer.isOff) return
    document.layerStore.setLayerOn(PHI_RASTER_LAYER_NAME, false)
  }

  private resetPhaseRuntimeState(preserveHighlightRoots = false) {
    this.flowRuntimeCache = undefined
    this.valveDebugFeature?.reset()
    this.clearManualBrushState()
    if (preserveHighlightRoots) {
      this.openHighlightGroups.clear()
      this.openHighlightConnections.clear()
      this.openHighlightPaths.clear()
      this.valveDeviceStates.clear()
    } else {
      this.removeOpenHighlight()
    }
  }

  private invalidateLoadedPhaseBinding(keepDrawing = false) {
    this.brushHighlightFeature?.suspend()
    this.manualHighlightRender.cancel()
    this.manualCorrections.clearHistory()
    this.manualCorrectionScope++
    this.tankLocator.stop()
    this.tankOptions = []
    this.phasePanel?.resetTankSelection()
    this.loadedPhase = undefined
    if (!keepDrawing) this.loadedDrawingAssetId = undefined
    this.pendingPhase = undefined
    this.phaseActivationToken++
    this.syncManualCorrectionControls()
    this.getSimpleUiPlugin()?.refreshToolbar()
  }

  private setLoadingState(loading: boolean) {
    if (loading) {
      this.brushHighlightFeature?.suspend()
      this.valveDebugFeature?.resetBrushDebug()
    }
    this.isLoadingFile = loading
    this.syncManualCorrectionControls()
    this.getSimpleUiPlugin()?.refreshToolbar()
    this.updateEmptyStateVisibility()
  }

  private finishLoadingState() {
    this.isLoadingFile = false
    if (this.canEditManualCorrections()) this.brushHighlightFeature?.resume()
    this.updateEmptyStateVisibility()
    this.syncPhaseContextBar()
  }

  private updateEmptyStateVisibility() {
    const needsPhase = Boolean(this.activeProject) && !this.phaseStore.snapshot().processes.some(
      process => process.sequences.some(sequence => sequence.phases.length > 0)
    )
    const phasePrompt = document.getElementById('emptyPhasePrompt')
    if (phasePrompt) {
      phasePrompt.hidden = !needsPhase
      phasePrompt.textContent = translate(this.appLocale, 'addPhasePrompt')
    }
    this.emptyState.classList.toggle(
      'hidden',
      this.hasOpenedFile || this.isLoadingFile || this.workspaceLoading.active
    )
  }

  private getFileNameFromUrl(url: string) {
    const paths = url.split('/')
    return paths[paths.length - 1] || url
  }

  private readFile(file: File): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(file)
    })
  }

  private showMessage(
    message: string,
    type: ToastTone = 'info'
  ) {
    reportMessage(translateUiText(this.appLocale, message), type)
  }
}

export function prepareWorkspaceStyles(): void {
  injectLoginStyles()
  injectAppShellResponsiveStyles()
  injectConfirmationModalStyles()
  injectParsingDetailsStyles()
  injectUiReferenceThemeStyles()
  injectPhaseConfigImportModalStyles()
  injectPhaseWorkspaceStyles()
}

export async function bootstrap(authService?: AuthService, user?: AuthUser): Promise<void> {
  prepareWorkspaceStyles()
  const app = new CadViewerApp(authService, user)
  await app.ready
}
