// src/assets/dummyStyles.js
// "Precision ledger" design system — ink + emerald, crisp paper cards,
// Sora display / Inter body / JetBrains Mono for numbers. Every export name
// and key is preserved so existing components keep working unchanged.

/* ---------- shared fragments ---------- */
const CARD = "border border-line bg-surface";
const INPUT =
  "w-full rounded-md border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15";
const LABEL = "mb-1.5 block text-[13px] font-medium text-ink";
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-md bg-brand px-[18px] py-[10px] text-[13.5px] font-semibold text-onbrand transition hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50";
const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-md border border-ink/15 bg-surface px-[18px] py-[10px] text-[13.5px] font-medium text-ink transition hover:border-ink/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20";
const BTN_GHOST =
  "inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-[13.5px] font-medium text-muted transition hover:bg-ink/5 hover:text-ink";
const HEADER_TITLE =
  "font-display text-[1.75rem] font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]";
const HEADER_SUB = "mt-2 max-w-3xl text-[15px] leading-relaxed text-muted";

/* ---------- AI invoice modal ---------- */
export const aiInvoiceModalStyles = {
  overlay: "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4",
  backdrop: "absolute inset-0 bg-solid/50 backdrop-blur-sm",
  modal:
    "relative w-full sm:max-w-2xl bg-surface rounded-t-2xl sm:rounded-2xl shadow-pop border border-line p-6 sm:p-7 z-10 max-h-[92vh] overflow-auto",
  title: "inline-flex items-center gap-2 font-display text-lg font-semibold text-ink",
  description: "text-sm text-muted mt-1",
  closeButton: "text-muted hover:text-ink transition",
  label: LABEL,
  textarea: INPUT + " min-h-[140px] resize-y",
  error: "mt-3 text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2",
  actions: "mt-5 flex flex-wrap items-center justify-end gap-3",
  cancelButton: BTN_SECONDARY,
  generateButton: BTN_PRIMARY,
};

/* ---------- business profile ---------- */
export const businessProfileStyles = {
  pageContainer: "space-y-6 sm:space-y-8",
  headerContainer: "text-center lg:text-left",
  headerTitle: HEADER_TITLE,
  headerSubtitle: HEADER_SUB,

  cardContainer: CARD + " px-4 py-5 sm:px-6 sm:py-6",
  cardHeaderContainer:
    "mb-5 flex items-center gap-2.5 border-b border-line pb-4",
  cardIconContainer: "hidden",
  cardTitle: "font-display text-[13px] font-semibold text-ink whitespace-nowrap",
  cardSubtitle: "text-[12px] text-muted",

  gridCols1: "grid grid-cols-1 gap-6",
  gridCols2: "grid grid-cols-1 md:grid-cols-2 gap-6",
  gridCols2Lg: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8",
  gridCols3: "grid grid-cols-1 md:grid-cols-3 gap-6",
  gridColSpan2: "md:col-span-2",

  label: LABEL,
  input: INPUT,
  textarea: INPUT,

  uploadArea:
    "group rounded-md border border-dashed border-line p-5 transition hover:border-ink/30",
  uploadIconContainer:
    "mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-canvas text-muted",
  uploadSmallIconContainer:
    "mx-auto flex h-9 w-9 items-center justify-center rounded-md bg-canvas text-muted",
  uploadTextTitle: "text-sm font-medium text-ink",
  uploadTextSubtitle: "text-xs text-muted mt-1",

  imagePreviewContainer: "text-center space-y-4",
  logoPreview: "w-40 h-32 mx-auto rounded-xl overflow-hidden flex items-center justify-center bg-canvas border border-line",
  stampPreview: "w-32 h-24 mx-auto rounded-xl overflow-hidden flex items-center justify-center bg-canvas border border-line",
  signaturePreview: "w-32 h-20 mx-auto rounded-xl overflow-hidden flex items-center justify-center bg-canvas border border-line",

  profileToolbar:
    "flex flex-wrap items-center gap-3 border border-line bg-surface px-4 py-3.5 sm:px-5",
  profileToolbarLabel: "text-[12.5px] text-muted",
  profileToolbarSelect: INPUT + " w-auto min-w-[220px] py-1.5",
  profileToolbarActions: "ml-auto flex flex-wrap items-center gap-2",
  profilePrimary:
    "inline-flex items-center gap-1.5 rounded-md bg-solid px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-brand hover:text-onbrand",
  profileSecondary:
    "inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[12px] font-medium text-ink transition hover:border-ink/40 disabled:opacity-50",
  profileDanger:
    "inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[12px] font-medium text-muted transition hover:border-rose-300 hover:text-rose-700 disabled:opacity-50",

  buttonGroup: "flex flex-wrap gap-2 justify-center sm:gap-3 md:gap-4",
  changeButton:
    "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-ink/15 px-3 py-1.5 text-[12px] font-medium text-ink transition hover:border-ink/40",
  removeButton:
    "inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[12px] font-medium text-muted transition hover:border-rose-300 hover:text-rose-700",

  taxContainer: "rounded-md border border-line bg-canvas p-5",
  taxInput: INPUT + " w-28 text-center font-mono",
  taxHelpText: "mt-3 text-[12px] text-muted",

  actionContainer: CARD + " px-5 py-4",
  actionInnerContainer: "flex flex-col sm:flex-row items-center justify-between gap-4",
  actionButtonGroup: "flex flex-wrap items-center gap-2 sm:gap-3 justify-center sm:justify-start",
  saveButton: BTN_PRIMARY,
  resetButton: BTN_SECONDARY,

  hoverScale: "group-hover:scale-105 transition-transform duration-300",
};

export const iconColors = {
  business: "bg-brand-soft text-brand",
  branding: "bg-amber-50 text-accent",
  assets: "bg-indigo-50 text-indigo-600",
};

export const customStyles = {
  inputPlaceholder: "placeholder:text-muted/70",
  taxPercentage: "text-2xl font-bold text-muted",
};

/* ---------- AI reminder modal ---------- */
export const aiReminderModalStyles = {
  overlay: "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4",
  backdrop: "absolute inset-0 bg-solid/50 backdrop-blur-sm",
  modal: "relative w-full sm:max-w-xl bg-surface rounded-t-2xl sm:rounded-2xl shadow-pop border border-line p-6 z-10 max-h-[92vh] overflow-auto",
  title: "font-display text-lg font-semibold text-ink",
  description: "text-sm text-muted mt-1",
  closeButton: "text-muted hover:text-ink transition",
  label: LABEL,
  textarea: INPUT,
  error: "mt-3 text-sm text-rose-600",
  previewHeader: "text-sm font-medium text-ink",
  previewHelper: "text-xs text-muted",
  previewBox: "mt-2 bg-canvas rounded-lg p-3 min-h-[120px] text-sm whitespace-pre-wrap border border-line",
  previewPlaceholder: "text-muted",
  previewPlaceholderHighlight: "font-medium text-ink",
  actions: "mt-4 flex flex-wrap items-center justify-end gap-3",
  resetButton: BTN_GHOST,
  copyButton: BTN_SECONDARY,
  copyButtonEnabled: "bg-surface hover:bg-canvas",
  copyButtonDisabled: "opacity-50 cursor-not-allowed",
  generateButton: BTN_PRIMARY,
};

/* ---------- create invoice ---------- */
export const createInvoiceStyles = {
  pageContainer: "space-y-6 sm:space-y-8",
  mainGrid: "grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-3",
  leftColumn: "min-w-0 space-y-6 sm:space-y-8 lg:col-span-2",
  rightColumn: "min-w-0 space-y-6 sm:space-y-8",

  headerContainer: "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4",
  headerTitle: HEADER_TITLE,
  headerSubtitle: HEADER_SUB,
  headerButtonContainer: "flex flex-wrap items-center gap-3",

  cardContainer: CARD + " w-full px-5 py-5 sm:px-6 sm:py-6",
  cardSmallContainer: CARD + " w-full px-5 py-5",
  cardHeaderContainer:
    "mb-5 flex flex-col gap-2 border-b border-line pb-4",
  cardHeaderWithButton:
    "mb-5 flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between",
  cardHeaderLeft: "flex items-center gap-2.5",
  cardIconContainer: "hidden",
  cardTitle: "font-display text-[13px] font-semibold text-ink",
  cardSubtitle:
    "mb-4 font-display text-[13px] font-semibold text-ink",

  gridCols1: "grid grid-cols-1 gap-6",
  gridCols2: "grid grid-cols-1 md:grid-cols-2 gap-6",
  gridCols3: "grid grid-cols-1 md:grid-cols-3 gap-6",
  gridCols2Lg: "grid grid-cols-1 lg:grid-cols-2 gap-8",
  gridColSpan2: "md:col-span-2",

  label: LABEL,
  labelWithMargin: LABEL,
  input: INPUT,
  inputMedium: INPUT + " font-medium",
  inputCenter: INPUT + " text-center font-medium",
  textarea: INPUT,
  inputSmall: INPUT + " text-sm",

  previewButton: BTN_SECONDARY,
  saveButton: BTN_PRIMARY,
  saveProfileButton:
    "inline-flex items-center gap-2 rounded-md border border-ink/15 px-3 py-1.5 text-[12.5px] font-medium text-ink transition hover:border-ink/40",
  addItemButton:
    "inline-flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-line px-4 py-2.5 text-[13px] font-medium text-muted transition hover:border-ink/30 hover:text-ink group",

  currencyStatusGrid: "mt-6 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2",
  currencyContainer: "flex gap-2",
  currencyButton:
    "flex flex-1 items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-left transition",
  currencyButtonActive1: "border-ink bg-canvas text-ink",
  currencyButtonActive2: "border-ink bg-canvas text-ink",
  currencyButtonInactive: "border-line bg-surface text-muted hover:border-ink/30",
  statusContainer: "hidden sm:flex flex-wrap gap-2",
  statusButton: "relative rounded-[3px] transition",
  statusButtonActive: "ring-1 ring-ink/50 ring-offset-2 ring-offset-surface",
  statusButtonInactive: "opacity-65 transition hover:opacity-100",
  statusDropdown: "mt-2 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:ring-2 focus:ring-brand/30 transition sm:hidden",
  currencyBadge: "text-sm text-muted bg-canvas px-3 py-1 rounded-lg border border-line",

  itemsTableHeader:
    "mb-2 hidden min-w-0 items-center gap-4 border-b border-line px-2 pb-2 text-[11.5px] font-medium text-muted lg:grid lg:grid-cols-12",
  itemsTableRow:
    "group grid min-w-0 grid-cols-6 items-center gap-4 border-b border-line/70 p-2 transition hover:bg-canvas/60 sm:grid-cols-12 lg:grid-cols-12",
  itemsInput: INPUT + " min-w-0 truncate text-sm sm:text-base",
  itemsNumberInput: INPUT + " text-right min-w-0 whitespace-nowrap text-sm sm:text-base",
  itemsTotal:
    "flex min-w-0 max-w-full items-center justify-start break-words text-sm font-semibold text-ink sm:text-base lg:justify-center",
  itemsRemoveButton:
    "flex items-center justify-center p-2 rounded-lg text-rose-500 hover:bg-rose-50 transition focus:outline-none",
  itemsFieldLabel: "block text-xs font-medium text-muted mb-1",

  itemsListWrapper: "space-y-4",
  itemRow: "min-w-0",
  itemColDescription: "col-span-6 lg:col-span-3 min-w-0",
  itemColQuantity: "col-span-3 lg:col-span-2 min-w-0",
  itemColUnitPrice: "col-span-3 lg:col-span-3 min-w-0",
  itemColTotal: "col-span-4 lg:col-span-3 min-w-0",
  itemColRemove: "col-span-2 lg:col-span-1 flex items-end justify-end pb-1.5 lg:items-center lg:justify-center lg:pb-0 min-w-0",

  uploadArea:
    "group rounded-md border border-dashed border-line p-5 transition hover:border-ink/30",
  uploadSmallArea:
    "group rounded-md border border-dashed border-line p-5 transition hover:border-ink/30",
  imagePreviewContainer: "text-center space-y-4",
  logoPreview: "w-32 h-24 lg:w-28 lg:h-20 mx-auto rounded-xl overflow-hidden flex items-center justify-center bg-canvas border border-line",
  stampPreview: "w-24 h-20 mx-auto rounded-xl overflow-hidden flex items-center justify-center bg-canvas border border-line",
  signaturePreview: "w-24 h-16 mx-auto rounded-xl overflow-hidden flex items-center justify-center bg-canvas border border-line",
  buttonGroup: "flex lg:flex-col xl:flex-row gap-2 justify-center",
  changeButton:
    "inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-soft text-brand-dark hover:bg-brand/10 transition text-sm font-medium cursor-pointer",
  removeButton:
    "inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition text-sm font-medium",
  uploadIconContainer:
    "mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-canvas text-muted",
  uploadSmallIconContainer:
    "mx-auto flex h-9 w-9 items-center justify-center rounded-md bg-canvas text-muted",
  uploadTextTitle: "text-sm font-medium text-ink",
  uploadTextSubtitle: "text-xs text-muted mt-1",

  summaryRow: "flex items-center justify-between gap-3 border-b border-line py-3",
  summaryLabel: "text-[13px] text-muted",
  summaryValue: "font-mono text-[13px] tabular-nums text-ink",
  taxRow: "flex items-center justify-between py-2",
  totalRow: "flex items-center justify-between border-t border-ink/15 py-3",
  totalLabel: "text-[14px] font-semibold text-ink",
  totalValue:
    "font-display text-[18px] font-semibold tabular-nums tracking-[-0.02em] text-brand",

  hoverScale: "group-hover:scale-105 transition-transform duration-300",
  iconHover: "group-hover:scale-110 transition-transform",
};

export const createInvoiceIconColors = {
  invoice: "bg-brand-soft text-brand",
  billFrom: "bg-emerald-50 text-emerald-600",
  billTo: "bg-indigo-50 text-indigo-600",
  items: "bg-amber-50 text-accent",
};

export const createInvoiceCustomStyles = {
  inputPlaceholder: "placeholder:text-muted/70",
  currencySymbol: "text-lg font-semibold text-muted",
};

/* ---------- app shell ---------- */
export const appShellStyles = {
  root: "min-h-screen bg-canvas text-ink",
  layout: "lg:flex",

  sidebar:
    "hidden lg:flex lg:flex-col bg-solid text-white/70 border-r border-white/10 transition-all duration-300 relative",
  sidebarCollapsed: "w-20",
  sidebarExpanded: "w-72",
  sidebarGradient: "absolute inset-0 bg-gradient-to-b from-brand/15 to-transparent pointer-events-none",
  sidebarContainer: "px-4 py-6 h-full flex flex-col justify-between relative z-10",

  logoContainer: "mb-8 flex items-center",
  logoContainerCollapsed: "justify-center",
  logoLink: "inline-flex items-center group gap-3",
  logoImage: "h-9 w-9 object-contain rounded-lg",
  logoTextContainer: "",
  logoText: "font-display font-bold text-lg text-white tracking-tight",
  logoUnderline: "h-0.5 w-0 group-hover:w-full bg-brand-light transition-all duration-300 mt-0.5",
  collapseButton: "p-2 ml-auto rounded-lg border border-white/10 text-white/60 hover:bg-white/5 hover:text-white transition group",

  nav: "space-y-1",
  sidebarLink: "group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition",
  sidebarLinkCollapsed: "justify-center",
  sidebarLinkActive: "bg-white/10 text-white relative",
  sidebarLinkInactive: "text-white/60 hover:text-white hover:bg-white/5",
  sidebarIcon: "transition",
  sidebarIconActive: "text-brand-light",
  sidebarIconInactive: "text-white/40 group-hover:text-white/80",
  sidebarText: "flex-1",
  sidebarActiveIndicator: "w-1.5 h-1.5 rounded-full bg-brand-light",

  userSection: "mt-auto",
  userDivider: "border-t border-white/10 pt-4",
  userDividerCollapsed: "px-1",
  userDividerExpanded: "px-2",
  logoutButton: "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/10 transition group",
  logoutIcon: "w-5 h-5 group-hover:scale-110 transition-transform",
  collapseSection: "mt-4 flex justify-center",
  collapseButtonInner: "flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 text-xs text-white/60 hover:text-white hover:bg-white/5 transition",
  collapseButtonCollapsed: "justify-center w-10",

  mobileOverlay: "lg:hidden fixed inset-0 z-50",
  mobileBackdrop: "absolute inset-0 bg-solid/60 backdrop-blur-sm",
  mobileSidebar: "absolute inset-y-0 left-0 w-72 bg-solid text-white/70 border-r border-white/10 p-6 overflow-auto",
  mobileHeader: "mb-8 flex items-center justify-between",
  mobileLogoLink: "inline-flex items-center gap-2",
  mobileLogoImage: "h-9 w-9 object-contain rounded-lg",
  mobileLogoText: "font-display font-bold text-lg text-white",
  mobileCloseButton: "p-2 rounded-lg border border-white/10 text-white/70 hover:bg-white/5",
  mobileCloseIcon: "w-5 h-5",
  mobileNav: "space-y-1",
  mobileNavLink: "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition",
  mobileNavLinkActive: "bg-white/10 text-white",
  mobileNavLinkInactive: "text-white/60 hover:text-white hover:bg-white/5",
  mobileLogoutSection: "mt-8 border-t border-white/10 pt-6",
  mobileLogoutButton: "w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/10 transition",

  header:
    "flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 lg:px-8 bg-surface/90 backdrop-blur border-b border-line sticky top-0 z-40 transition-all min-h-[4.5rem]",
  headerScrolled: "shadow-card",
  headerNotScrolled: "shadow-none",
  headerTopSection: "flex items-center justify-between sm:justify-start w-full sm:w-auto py-3 sm:py-0",
  headerContent: "flex items-center gap-3 sm:gap-6",
  mobileMenuButton: "lg:hidden inline-flex items-center justify-center p-2.5 rounded-xl border border-line bg-surface hover:bg-canvas transition",
  mobileMenuIcon: "w-5 h-5 text-ink",
  desktopCollapseButton: "hidden lg:flex items-center justify-center p-2 rounded-xl border border-line bg-surface hover:bg-canvas transition",
  welcomeContainer: "flex flex-col",
  welcomeTitle: "font-display text-lg sm:text-xl lg:text-2xl font-bold text-ink tracking-tight",
  welcomeName: "text-brand",
  welcomeSubtitle: "text-xs sm:text-sm text-muted mt-0.5 sm:mt-1",
  mobileUserAvatar: "lg:hidden flex items-center gap-2",
  mobileAvatar: "w-8 h-8 rounded-xl bg-brand flex items-center justify-center text-onbrand text-xs font-semibold",

  headerActions: "flex items-center justify-between sm:justify-end gap-3 sm:gap-4 pb-3 sm:pb-0 border-t border-line sm:border-t-0 pt-3 sm:pt-0",
  ctaButton: "group inline-flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-brand text-onbrand font-semibold shadow-sm hover:bg-brand-dark transition text-sm sm:text-base flex-1 sm:flex-none justify-center",
  ctaIcon: "w-4 h-4 text-onbrand",
  ctaArrow: "w-0 group-hover:w-2 group-hover:ml-1 transition-all overflow-hidden hidden sm:block",
  userSectionDesktop: "lg:flex md:flex items-center gap-4 pl-4 border-l border-line",
  userInfo: "hidden sm:block text-right",
  userName: "max-w-[160px] truncate text-sm font-medium text-ink",
  userEmail: "max-w-[160px] truncate text-xs text-muted",
  userAvatarContainer: "relative",
  userAvatar: "w-11 h-11 rounded-2xl bg-brand flex items-center justify-center text-onbrand font-semibold cursor-pointer group",
  userAvatarBorder: "absolute inset-0 rounded-2xl border-2 border-white/20 group-hover:border-white/40 transition",
  userStatus: "absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white",

  main: "p-4 sm:p-6 lg:p-8",
  mainContainer: "max-w-7xl mx-auto",
};

/* ---------- dashboard ---------- */
export const dashboardStyles = {
  pageContainer: "space-y-6",
  headerContainer: "",
  headerTitle: HEADER_TITLE,
  headerSubtitle: HEADER_SUB,

  // Three figures sharing one ruled band instead of three floating cards.
  kpiGrid: "grid grid-cols-1 gap-px overflow-hidden border border-line bg-line sm:grid-cols-3",

  mainGrid: "grid grid-cols-1 gap-6 xl:grid-cols-[300px_minmax(0,1fr)]",
  sidebarColumn: "space-y-6",
  contentColumn: "min-w-0",

  cardContainer: CARD,
  cardContainerOverflow: CARD + " overflow-hidden",

  sidebarPanel: CARD,
  sidebarHeader: "border-b border-line px-5 py-3.5",
  sidebarTitle: "font-display text-[13px] font-semibold text-ink",

  statRow:
    "flex items-baseline justify-between gap-4 border-b border-line px-5 py-[11px] last:border-b-0",
  statLabel: "text-[13px] text-muted",
  statValue: "font-mono text-[13px] tabular-nums text-ink",

  // kept for older markup
  quickStatsCard: CARD,
  quickStatsTitle: "",
  quickStatsRow: "",
  quickStatsLabel: "",
  quickStatsValue: "",

  quickActionsContainer: "divide-y divide-line",
  quickActionButton:
    "group flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-canvas",
  quickActionIcon: "text-muted transition group-hover:text-ink",
  quickActionIconContainer: "",
  quickActionText: "text-[13.5px] text-ink",
  quickActionBlue: "",
  quickActionGray: "",
  quickActionIconBlue: "",
  quickActionIconGray: "",

  tableHeader: "flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4",
  tableHeaderContent: "flex items-center justify-between gap-4",
  tableTitle: "font-display text-[15px] font-semibold text-ink",
  tableSubtitle: "mt-0.5 text-[12.5px] text-muted",
  tableActionButton:
    "inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-medium text-muted transition hover:text-ink",

  tableContainer: "overflow-x-auto",
  table: "w-full min-w-[620px] text-left",
  tableHead: "border-b border-line bg-canvas/60",
  tableHeaderCell: "whitespace-nowrap px-5 py-2.5 text-[11.5px] font-medium text-muted",
  tableHeaderCellRight:
    "whitespace-nowrap px-5 py-2.5 text-right text-[11.5px] font-medium text-muted",
  tableBody: "divide-y divide-line",
  tableRow: "group cursor-pointer transition hover:bg-canvas/70",
  tableCell: "px-5 py-3.5",

  clientAvatar:
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-line bg-canvas font-mono text-[11px] font-semibold text-ink",
  clientInfo: "text-[13.5px] font-medium text-ink",
  clientSubInfo: "mt-0.5 font-mono text-[11px] text-muted",

  amountCell: "font-mono text-[13px] tabular-nums text-ink",
  dateCell: "text-[12.5px] text-muted",

  actionButton:
    "inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted transition hover:text-ink",

  emptyState: "px-6 py-14 text-center",
  emptyStateIcon: "mx-auto h-6 w-6 text-muted",
  emptyStateText: "",
  emptyStateMessage: "mt-3 text-[13.5px] text-muted",
  emptyStateAction:
    "mt-3 inline-block text-[13px] font-medium text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand",

  errorBox:
    "border border-rose-200 bg-rose-50 px-5 py-4 text-[13px] text-rose-800",
  errorButton:
    "mt-3 inline-flex items-center gap-2 rounded-md border border-rose-300 bg-surface px-3 py-1.5 text-[12.5px] font-medium text-rose-800 transition hover:border-rose-400",
};

/* ---------- invoices ---------- */
export const invoicesStyles = {
  pageContainer: "space-y-6 sm:space-y-8",

  headerContainer: "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4",
  headerTitle: HEADER_TITLE,
  headerSubtitle: HEADER_SUB,
  headerActions: "flex flex-col xs:flex-row items-stretch xs:items-center gap-3",
  aiButton: BTN_SECONDARY + " group",
  createButton: BTN_PRIMARY,

  statsGrid:
    "grid grid-cols-2 gap-px overflow-hidden border border-line bg-line md:grid-cols-4",
  statCard: "bg-surface px-5 py-5",
  statValue:
    "font-display text-[1.5rem] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink",
  statLabel: "mt-2 text-[12.5px] text-muted",

  filtersCard: CARD + " px-5 py-5 sm:px-6",
  filtersHeader:
    "mb-5 flex flex-col gap-2 border-b border-line pb-4 lg:flex-row lg:items-center lg:justify-between",
  filtersHeaderLeft: "flex items-center gap-2.5",
  filtersIconContainer: "hidden",
  filtersTitle: "font-display text-[13px] font-semibold text-ink",
  filtersCount: "text-[12.5px] text-muted",
  filtersCountNumber: "font-mono text-ink",

  filtersGrid: "grid grid-cols-1 lg:grid-cols-5 gap-4",
  searchContainer: "lg:col-span-2",
  filterLabel: LABEL,
  searchInputContainer: "relative",
  searchIcon: "absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted",
  searchInput: INPUT + " pl-10",
  selectInput: INPUT,

  dateRangeContainer: "lg:col-span-2",
  dateRangeFlex: "flex flex-col sm:flex-row sm:items-center gap-3",
  dateInput: INPUT + " sm:flex-1 min-w-0",
  dateSeparator: "flex items-center justify-center",
  dateSeparatorText: "text-muted text-sm",

  filtersFooter: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-6 pt-6 border-t border-line",
  perPageContainer: "flex items-center gap-3",
  perPageLabel: "text-sm font-medium text-ink",
  perPageSelect: INPUT + " w-auto",
  resetButton: BTN_SECONDARY,

  tableCard: CARD + " overflow-hidden",
  tableHeader: "px-5 sm:px-6 py-5 border-b border-line",
  tableHeaderContent: "flex items-center justify-between",
  tableTitle: "font-display text-lg font-semibold text-ink",
  tableSubtitle: "text-sm text-muted mt-1",
  tableSubtitleBold: "font-medium text-ink",

  tableContainer: "overflow-x-auto",
  table: "w-full min-w-[680px]",
  tableHead: "border-b border-line bg-canvas/60",
  tableHeaderCell:
    "cursor-pointer whitespace-nowrap px-5 py-2.5 text-left text-[11.5px] font-medium text-muted transition hover:text-ink sm:px-6",
  tableHeaderCellRight:
    "whitespace-nowrap px-5 py-2.5 text-right text-[11.5px] font-medium text-muted sm:px-6",
  tableHeaderContent: "flex items-center gap-2",
  tableBody: "divide-y divide-line",
  tableRow: "hover:bg-canvas/60 transition group",

  clientCell: "px-5 py-3.5 sm:px-6",
  clientContainer: "flex items-center gap-3",
  clientAvatar:
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-line bg-canvas font-mono text-[11px] font-semibold text-ink",
  clientInfo: "text-[13.5px] font-medium text-ink",
  clientId: "mt-0.5 font-mono text-[11px] text-muted",
  clientEmail: "text-xs text-muted mt-0.5 hidden md:block",

  amountCell:
    "px-5 py-3.5 font-mono text-[13px] tabular-nums text-ink sm:px-6",
  statusCell: "px-5 py-3.5 sm:px-6",
  dateCell: "px-5 py-3.5 text-[12.5px] text-muted sm:px-6",

  actionsCell: "px-5 py-3.5 text-right sm:px-6",
  actionsContainer: "flex items-center justify-end gap-4",
  viewButton:
    "inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted transition hover:text-ink",
  sendButton:
    "inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted/70 transition hover:text-rose-700",
  buttonIcon: "h-3.5 w-3.5",

  emptyState: "px-6 py-12 text-center",
  emptyStateIconContainer: "w-16 h-16 mx-auto bg-canvas rounded-full flex items-center justify-center border border-line",
  emptyStateIcon: "w-8 h-8 text-muted",
  emptyStateText: "text-muted space-y-3",
  emptyStateTitle: "font-display font-medium text-lg text-ink",
  emptyStateMessage: "text-sm max-w-md mx-auto",
  emptyStateAction: "text-brand hover:text-brand-dark font-medium",

  paginationContainer: "px-5 sm:px-6 py-4 bg-canvas/60 border-t border-line",
  pagination: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
  paginationText: "text-sm text-muted",
  paginationControls: "flex flex-wrap items-center gap-2",
  paginationButton: "flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink transition hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50",
  paginationNumbers: "flex items-center gap-1",
  paginationNumber: "h-8 w-8 rounded-[4px] text-[12.5px] font-medium transition",
  paginationNumberActive: "bg-brand text-onbrand shadow-sm",
  paginationNumberInactive: "text-muted hover:bg-ink/5",
};

/* ---------- features (landing) ---------- */
export const featuresStyles = {
  section: "relative border-b border-line bg-surface py-20 sm:py-24",
  backgroundBlob1: "hidden",
  backgroundBlob2: "hidden",
  backgroundBlob3: "hidden",

  container: "relative mx-auto max-w-shell px-5 sm:px-8",

  headerContainer:
    "grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-16",
  badge: "hidden",
  badgeDot: "hidden",
  badgeText: "hidden",
  title:
    "font-display text-[1.9rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[2.5rem]",
  titleGradient: "text-ink",
  subtitle: "max-w-[54ch] text-[15.5px] leading-[1.7] text-muted lg:pb-1",

  featuresGrid: "mt-12 border-t border-line",
  featureCard:
    "group grid items-start gap-4 border-b border-line py-7 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] sm:gap-12",
  featureCardGradient: "hidden",
  featureCardBorder: "hidden",
  featureCardContent: "flex items-start gap-3.5",
  featureCardIconContainer: "mt-0.5 shrink-0 text-brand",
  featureCardTextContainer: "",
  featureCardTitle:
    "font-display text-[17px] font-semibold tracking-[-0.01em] text-ink",
  featureCardDescription: "text-[15px] leading-[1.7] text-muted sm:pt-0.5",
  featureCardCta: "hidden",
  featureCardCtaText: "hidden",
  featureCardCtaIcon: "hidden",

  bottomCtaContainer:
    "mt-14 flex flex-col gap-5 border border-line bg-canvas px-6 py-7 sm:flex-row sm:items-center sm:justify-between",
  bottomCtaCopy: "max-w-[46ch] text-[14.5px] leading-[1.6] text-muted",
  bottomCtaButton: BTN_PRIMARY + " shrink-0",
  bottomCtaButtonText: "Try it with your own text",
  bottomCtaButtonIcon: "w-4 h-4",
};

/* ---------- hero (landing) ---------- */
export const heroStyles = {
  section: "relative overflow-hidden border-b border-line bg-canvas",
  bgElement1: "hidden",
  bgElement2: "hidden",
  bgElement3: "hidden",
  gridPattern:
    "pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,27,34,0.05)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:92px_100%] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]",

  container:
    "relative mx-auto max-w-shell px-5 pb-20 pt-14 sm:px-8 lg:pb-28 lg:pt-20",
  grid: "grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-14",

  content: "min-w-0",
  contentInner: "min-w-0",

  badge: "inline-flex items-center gap-2.5 text-[13px] font-medium text-muted",
  badgeDot: "h-px w-6 bg-brand",
  badgeText: "",

  heading:
    "mt-6 font-display text-[2.1rem] font-bold leading-[1.05] tracking-[-0.032em] text-ink xs:text-[2.45rem] sm:text-[3rem] lg:text-[3.2rem]",
  headingLine1: "block",
  headingLine2: "block text-brand",
  headingLine3: "block",

  description: "mt-6 max-w-[46ch] text-[16.5px] leading-[1.68] text-muted",
  descriptionHighlight: "font-semibold text-ink",

  ctaContainer: "mt-9 flex flex-col gap-3 sm:flex-row sm:items-center",
  primaryButton:
    "group inline-flex items-center justify-center gap-2 rounded-md bg-brand px-6 py-[13px] text-[14.5px] font-semibold text-onbrand transition hover:bg-brand-dark",
  primaryButtonOverlay: "hidden",
  primaryButtonText: "",
  primaryButtonIcon: "h-4 w-4 transition-transform group-hover:translate-x-0.5",
  ctaNote: "mt-3 text-[12.5px] text-muted",
  secondaryButton:
    "inline-flex items-center justify-center gap-2 rounded-md border border-ink/15 bg-surface px-6 py-[13px] text-[14.5px] font-medium text-ink transition hover:border-ink/40",
  secondaryButtonIcon: "h-4 w-4 text-muted",

  featuresGrid:
    "mt-12 grid grid-cols-1 gap-px overflow-hidden border border-line bg-line sm:grid-cols-3",
  featureItem: "bg-surface px-5 py-4",
  featureIcon: "hidden",
  featureText: "",
  featureLabel: "block text-[13.5px] font-semibold text-ink",
  featureDesc: "mt-0.5 block text-[12.5px] text-muted",

  demoColumn: "relative w-full min-w-0",
  demoFloating1: "hidden",
  demoFloating2: "hidden",
  demoContainer: "relative",

  demoCard:
    "relative w-full border border-line bg-surface px-6 py-7 shadow-pop sm:px-8 sm:py-9",
  cardHeader:
    "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 border-b border-line pb-5",
  cardLogoContainer: "flex items-center gap-3",
  cardLogo:
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] bg-solid font-display text-[11px] font-semibold tracking-[0.04em] text-white",
  cardClient: "hidden",
  cardClientName:
    "font-display text-[15px] font-semibold tracking-[-0.01em] text-ink",
  cardClientGst:
    "mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-muted",
  cardInvoiceInfo: "text-right",
  cardInvoiceLabel: "text-[12px] text-muted",
  cardInvoiceNumber: "mt-0.5 font-mono text-[13px] font-medium text-ink",
  cardDueDate: "mt-1 text-[11.5px] text-muted",
  cardStatus:
    "mt-2.5 inline-block rounded-[2px] border border-brand/25 bg-brand-soft px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-brand-dark",

  itemsHeader:
    "mt-5 grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-line pb-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted",
  itemsContainer: "divide-y divide-line/70",
  itemRow: "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 py-3",
  itemDot: "hidden",
  itemDescription: "text-[13.5px] text-ink",
  itemAmount: "font-mono text-[13px] tabular-nums text-ink",

  calculationContainer: "mt-5 space-y-2.5",
  calculationRow: "flex justify-between text-[12.5px]",
  calculationLabel: "text-muted",
  calculationValue: "font-mono tabular-nums text-ink",
  totalRow:
    "mt-3 flex items-baseline justify-between border-t border-ink/15 pt-3.5",
  totalLabel: "text-[13px] font-semibold text-ink",
  totalValue:
    "font-display text-[22px] font-semibold tracking-[-0.02em] tabular-nums text-brand",

  actionButtons: "hidden",
  previewButton: "hidden",
  previewButtonText: "hidden",
  sendButton: "hidden",
  sendButtonText: "hidden",

  stamp:
    "mt-6 ml-auto w-fit rotate-[-7deg] rounded-[2px] border-2 border-brand/30 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-brand/50",

  aiIndicator:
    "mt-4 flex items-center gap-2.5 border border-line bg-solid px-4 py-3",
  aiIndicatorContent:
    "flex min-w-0 items-center gap-2.5 font-mono text-[11px] text-white/55",
  aiIndicatorDot: "h-1.5 w-1.5 shrink-0 rounded-full bg-brand-light",
  aiIndicatorText: "truncate text-white/90",

  cornerAccent1: "hidden",
  cornerAccent2: "hidden",
  cardBackground: "hidden",

  scrollIndicator: "hidden",
  scrollContainer: "hidden",
  scrollText: "hidden",
  scrollBar: "hidden",
  scrollDot: "hidden",
};

/* ---------- invoice preview ---------- */
export const invoicePreviewStyles = {
  pageContainer: "min-h-screen p-3 xs:p-4 sm:p-6 bg-canvas",
  container: "max-w-5xl mx-auto",
  noPrint: "no-print",

  headerContainer: "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6",
  headerTitle: HEADER_TITLE,
  headerSubtitle: "mt-2 text-base sm:text-lg text-muted",
  headerInvoiceNumber: "font-mono font-semibold text-brand",
  headerActions: "flex flex-wrap items-center gap-2 sm:gap-3",
  sendReminderButton: BTN_SECONDARY,
  editInvoiceButton: BTN_SECONDARY,
  printButton: BTN_SECONDARY,
  downloadButton: BTN_PRIMARY,

  printArea: "print-preview-container",
  printHeader: "print-preview-header",
  companyInfo: "print-preview-company-info",
  logo: "print-preview-logo",
  invoiceFromLabel: "text-[10px] font-semibold text-muted uppercase tracking-wider mb-1",
  companyName: "font-display text-xl font-bold text-ink mb-2",
  companyAddress: "text-sm text-muted print-preview-address mb-1",
  companyContact: "flex flex-wrap gap-4 text-sm text-muted",
  invoiceInfo: "print-preview-invoice-info",
  invoiceTitle: "font-display text-2xl font-bold text-ink mb-2",
  invoiceNumber: "font-mono text-lg text-muted mb-4",
  invoiceDetails: "space-y-2 text-sm",
  invoiceDetailRow: "flex justify-between gap-6",
  invoiceDetailLabel: "text-muted font-medium",
  invoiceDetailValue: "font-semibold text-ink font-mono",

  statusPaid: "text-emerald-600",
  statusUnpaid: "text-amber-600",
  statusOverdue: "text-rose-600",
  statusDraft: "text-muted",

  section: "print-preview-section",
  flexContainer: "print-preview-flex",
  billToLabel: "text-[10px] font-semibold text-muted uppercase tracking-wider mb-2",
  clientName: "font-semibold text-ink text-lg",
  clientDetails: "space-y-1",
  clientText: "text-sm text-muted",
  paymentDetailsLabel: "text-[10px] font-semibold text-muted uppercase tracking-wider mb-2",
  paymentDetails: "space-y-2 text-sm",
  paymentDetailRow: "flex justify-between",
  paymentDetailLabel: "text-muted",
  paymentDetailValue: "font-medium text-ink font-mono",

  table: "print-preview-table",
  tableHeader: "text-xs font-semibold text-muted uppercase tracking-wider",
  tableCell: "font-medium text-ink",
  tableCellRight: "text-right",
  tableCellBold: "font-semibold",

  notesLabel: "text-sm font-medium text-ink mb-2",
  notesContent: "text-sm text-muted bg-canvas p-3 rounded-lg border border-line",

  signatureLabel: "text-sm font-medium text-ink mb-3",
  signatureContainer: "text-center",
  signatureImage: "print-preview-signature mx-auto",
  signatureName: "font-semibold border-t border-line pt-1 text-ink",
  signatureTitle: "text-xs text-muted mt-1",
  stampLabel: "text-sm font-medium text-ink mb-3",
  stampContainer: "text-center",
  stampImage: "print-preview-stamp mx-auto",
  placeholderContainer: "h-16 flex items-center justify-center text-sm text-muted border border-dashed border-line rounded-lg",

  totalsContainer: "print-preview-totals",
  totalsRow: "flex justify-between",
  totalsLabel: "text-sm font-medium text-muted",
  totalsValue: "text-sm font-medium text-ink font-mono",
  totalDivider: "border-t border-line my-2 pt-2",
  totalAmountLabel: "text-lg font-bold text-ink",
  totalAmountValue: "text-lg font-bold text-brand font-mono",

  footer: "print-preview-section border-t border-line pt-4",
  footerText: "text-center text-sm text-muted",
  footerSubText: "text-center text-xs text-muted mt-2",

  emptyStateContainer: "max-w-4xl mx-auto",
  emptyStateCard: CARD + " p-8 text-center",
  emptyStateIconContainer: "w-16 h-16 mx-auto bg-rose-50 rounded-full flex items-center justify-center text-rose-500 mb-4",
  emptyStateIcon: "w-8 h-8",
  emptyStateTitle: "font-display text-xl font-semibold text-ink",
  emptyStateMessage: "text-muted mt-2 max-w-md mx-auto",
  emptyStateButton: BTN_PRIMARY,
};

/* ---------- pricing (landing) ---------- */
export const pricingStyles = {
  section: "relative border-b border-line bg-surface py-20 sm:py-24",
  bgElement1: "hidden",
  bgElement2: "hidden",
  bgElement3: "hidden",

  container: "relative mx-auto max-w-shell px-5 sm:px-8",

  headerContainer:
    "flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between",
  badge: "hidden",
  badgeDot: "hidden",
  badgeText: "hidden",
  title:
    "font-display text-[1.9rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[2.5rem]",
  titleGradient: "text-ink",
  description: "mt-3 max-w-[52ch] text-[15.5px] leading-[1.7] text-muted",

  billingToggle:
    "inline-flex items-center gap-1 self-start rounded-md border border-line bg-canvas p-1 sm:self-auto",
  billingButton:
    "rounded-[3px] px-3.5 py-1.5 text-[13px] font-medium transition",
  billingButtonActive: "bg-surface text-ink shadow-sm",
  billingButtonInactive: "text-muted hover:text-ink",
  billingBadge:
    "ml-2 rounded-[2px] bg-brand-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-brand-dark",

  grid: "mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",

  enterpriseRow:
    "mt-6 flex flex-col gap-4 border border-line bg-canvas px-6 py-6 sm:flex-row sm:items-center sm:justify-between",
  enterpriseTitle: "font-display text-[17px] font-semibold text-ink",
  enterpriseCopy: "mt-1 max-w-[52ch] text-[14px] leading-[1.6] text-muted",

  additionalInfo: "mt-12",
  featuresCard: "border-t border-line pt-8",
  featuresTitle: "font-display text-[14px] font-semibold text-ink",
  featuresGrid:
    "mt-5 grid gap-x-10 gap-y-3 text-[13.5px] text-muted sm:grid-cols-3",
  featureItem: "flex items-center gap-2.5",
  featureDot: "h-1 w-1 shrink-0 rounded-full bg-brand",

  faqCta: "mt-10 border-t border-line pt-6",
  faqText: "text-[14px] text-muted",
  contactLink:
    "font-medium text-ink underline decoration-brand/40 decoration-1 underline-offset-4 transition hover:decoration-brand",
};

export const pricingCardStyles = {
  card: "group relative flex h-full flex-col border border-line bg-surface px-6 py-7 transition hover:border-ink/25",
  cardPopular: "border-ink",
  cardRegular: "",

  popularBadge: "absolute -top-px right-6",
  popularBadgeContent:
    "block rounded-b-[3px] bg-brand px-2 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-onbrand",

  gradientOverlay: "hidden",
  animatedBorder: "hidden",
  content: "flex h-full flex-col",

  header: "pr-24",
  title: "font-display text-[16px] font-semibold text-ink",
  titlePopular: "",
  titleRegular: "",
  description: "mt-1.5 text-[13px] leading-[1.55] text-muted",

  priceContainer: "mt-6",
  priceWrapper: "flex items-baseline gap-1",
  price:
    "font-display text-[2.4rem] font-semibold leading-none tracking-[-0.03em] tabular-nums",
  pricePopular: "text-ink",
  priceRegular: "text-ink",
  period: "text-[13px] text-muted",
  annualBadge: "mt-2 inline-block font-mono text-[10px] text-brand-dark",

  featuresList: "mt-6 flex-1 space-y-2.5 border-t border-line pt-6",
  featureItem: "flex items-start gap-2.5 text-[13.5px] leading-[1.5] text-muted",
  featureIcon: "mt-[3px] h-3.5 w-3.5 shrink-0 text-brand",
  featureIconPopular: "text-brand",
  featureIconRegular: "text-brand",
  featureText: "",

  ctaButton:
    "mt-7 inline-flex w-full items-center justify-center rounded-md px-4 py-2.5 text-[13.5px] font-semibold transition",
  ctaButtonPopular: "bg-brand text-onbrand hover:bg-brand-dark",
  ctaButtonRegular:
    "border border-ink/15 bg-surface text-ink hover:border-ink hover:bg-ink hover:text-canvas",
  ctaButtonText: "",
  ctaButtonTextPopular: "",
  ctaButtonTextRegular: "",

  cornerAccent1: "hidden",
  cornerAccent2: "hidden",
};

/* ---------- auth / login ---------- */
export const authStyles = {
  pageContainer: "min-h-screen bg-canvas text-ink antialiased",
  authContainer: "flex items-center justify-center px-4 py-16 sm:px-6",
  authCard: "w-full max-w-[420px] border border-line bg-surface p-8 shadow-card",

  authTitle: "font-display text-[1.6rem] font-semibold tracking-[-0.02em] text-ink",
  authSubtitle: "mt-1.5 mb-6 text-[13.5px] leading-relaxed text-muted",

  errorContainer:
    "mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700",

  form: "space-y-4",
  formField: LABEL,
  input: INPUT,
  passwordContainer: "relative",
  passwordInput: INPUT + " pr-16",
  passwordToggle:
    "absolute right-2 top-1/2 -translate-y-1/2 rounded-[3px] px-2 py-1 text-[12px] font-medium text-muted hover:text-ink focus:outline-none",

  submitButton: BTN_PRIMARY + " w-full py-3",
  submitButtonDisabled: "disabled:cursor-not-allowed disabled:opacity-50",

  footerContainer: "mt-6 text-center text-[13px] text-muted",
  footerLink:
    "font-medium text-brand underline decoration-brand/30 decoration-1 underline-offset-4 hover:decoration-brand",

  eyeIcon: "w-5 h-5",
  eyeOffIcon: "w-5 h-5",
};

export const loginStyles = {
  root: "relative min-h-screen bg-canvas text-ink antialiased",
  container: "flex items-center justify-center px-4 py-16 sm:px-6",

  formContainer: "w-full max-w-[420px] border border-line bg-surface p-6 shadow-card sm:p-8",
  title: "font-display text-[1.6rem] font-semibold tracking-[-0.02em] text-ink",
  subtitle: "mt-1.5 mb-6 text-[13.5px] leading-relaxed text-muted",

  error:
    "mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700",

  form: "space-y-4",
  formGroup: "",
  label: LABEL,
  input: INPUT,
  passwordContainer: "relative",
  passwordInput: INPUT + " pr-16",
  passwordToggle:
    "absolute right-2 top-1/2 -translate-y-1/2 rounded-[3px] px-2 py-1 text-[12px] font-medium text-muted hover:text-ink focus:outline-none",
  passwordIcon: "w-5 h-5",

  formOptions: "flex items-center justify-between text-[13px]",
  rememberContainer: "inline-flex items-center gap-2",
  rememberCheckbox: "rounded-[2px] border-line text-brand focus:ring-brand/30",
  rememberText: "text-muted",
  forgotPassword:
    "text-brand underline decoration-brand/30 decoration-1 underline-offset-4 hover:decoration-brand",

  submitButton: BTN_PRIMARY + " w-full py-3",

  signupContainer: "mt-6 text-center text-[13px] text-muted",
  signupLink:
    "font-medium text-brand underline decoration-brand/30 decoration-1 underline-offset-4 hover:decoration-brand",
};

/* ---------- navbar (landing) ---------- */
export const navbarStyles = {
  header:
    "sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-md",
  container: "mx-auto max-w-shell px-5 sm:px-8",
  nav: "flex h-[70px] items-center justify-between",

  logoSection: "flex items-center gap-10",
  logoLink: "inline-flex items-center gap-2.5",
  logoImage: "h-8 w-8 rounded-[3px] object-contain",
  logoText:
    "font-display text-[15px] font-semibold tracking-[-0.02em] text-ink sm:text-[16px]",

  desktopNav: "hidden items-center gap-8 md:flex",
  navLink: "text-[13.5px] font-medium text-ink/75 transition hover:text-ink",
  navLinkInactive: "text-[13.5px] font-medium text-muted transition hover:text-ink",

  authSection: "hidden items-center gap-2 md:flex",
  signInButton:
    "rounded-md px-3.5 py-2 text-[13.5px] font-medium text-ink transition hover:bg-ink/5",
  signUpButton:
    "group inline-flex items-center gap-2 rounded-md bg-solid px-4 py-[9px] text-[13.5px] font-semibold text-white transition hover:bg-brand hover:text-onbrand",
  signUpOverlay: "hidden",
  signUpText: "",
  signUpIcon: "h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5",

  mobileMenuButton:
    "rounded-md border border-line bg-surface p-2 transition hover:border-ink/30 md:hidden",
  mobileMenuIcon: "relative h-4 w-4",
  mobileMenuLine1:
    "absolute left-0 top-1/2 h-[1.5px] w-4 -translate-y-1/2 rounded-full bg-ink transition-all duration-300",
  mobileMenuLine1Open: "rotate-45",
  mobileMenuLine1Closed: "-translate-y-1",
  mobileMenuLine2:
    "absolute left-0 top-1/2 h-[1.5px] w-4 -translate-y-1/2 rounded-full bg-ink transition-all duration-300",
  mobileMenuLine2Open: "opacity-0",
  mobileMenuLine2Closed: "opacity-100",
  mobileMenuLine3:
    "absolute left-0 top-1/2 h-[1.5px] w-4 -translate-y-1/2 rounded-full bg-ink transition-all duration-300",
  mobileMenuLine3Open: "-rotate-45",
  mobileMenuLine3Closed: "translate-y-1",

  mobileMenu: "border-t border-line bg-canvas md:hidden",
  mobileMenuContainer: "space-y-1 px-5 py-4",
  mobileNavLink: "block py-2.5 text-[14px] font-medium text-ink",
  mobileAuthSection: "mt-2 space-y-2 border-t border-line pt-4",
  mobileSignIn:
    "block py-2.5 text-[14px] font-medium text-ink",
  mobileSignUp: BTN_PRIMARY + " w-full",
};

/* ---------- footer (landing) ---------- */
export const footerStyles = {
  footer: "border-t border-line bg-solid text-white/60",
  container: "mx-auto max-w-shell px-5 sm:px-8",
  top: "grid grid-cols-1 gap-8 py-12 sm:grid-cols-2 sm:gap-10 sm:py-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-8",
  brandColumn: "",
  brandLink: "inline-flex items-center gap-2.5",
  brandImage: "h-8 w-8 rounded-[3px] object-contain",
  brandName: "font-display text-[15px] font-semibold text-white",
  brandCopy: "mt-4 max-w-[34ch] text-[13.5px] leading-[1.65] text-white/50",
  columnTitle: "mb-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35",
  columnLinks: "space-y-2.5",
  columnLink: "block text-[13.5px] text-white/65 transition hover:text-white",
  bottom:
    "flex flex-col gap-3 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between",
  copyright: "text-[12.5px] text-white/45",
  legalLinks: "flex items-center gap-5",
  legalLink: "text-[12.5px] text-white/55 transition hover:text-white",
};

/* ---------- kpi card ---------- */
export const kpiCardStyles = {
  // A ledger figure: label, amount, then a ruled note. No icon tile, no
  // invented trend percentage.
  cardContainer: "bg-surface px-6 py-6",
  label: "text-[12.5px] text-muted",
  value:
    "mt-2 font-display text-[1.7rem] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink",
  hint: "mt-4 border-t border-line pt-2.5 text-[12px] text-muted",

  // kept so older imports keep working
  content: "",
  headerContainer: "",
  mainContent: "",
  iconTrendContainer: "hidden",
  iconContainer: "hidden",
  icon: "hidden",
  trendBadge: "hidden",
  trendBadgePositive: "hidden",
  trendBadgeNegative: "hidden",
  trendBadgeNeutral: "hidden",
  trendIcon: "hidden",
  trendIconNegative: "hidden",
  textContent: "",
  title: "text-[12.5px] text-muted",
  animatedBackground: "hidden",
  cornerAccent: "hidden",
  progressContainer: "hidden",
  progressLabels: "hidden",
  progressBar: "hidden",
  progressFill: "hidden",
  iconColors: { default: "", revenue: "", growth: "", document: "", clock: "" },
  progressWidths: { revenue: "", growth: "", default: "" },
};

/* ---------- reports ---------- */
export const reportsStyles = {
  pageContainer: "space-y-6",
  headerTitle: HEADER_TITLE,
  headerSubtitle: HEADER_SUB,
  headerNote: "mt-3 text-[12px] text-muted",

  kpiGrid:
    "grid grid-cols-1 gap-px overflow-hidden border border-line bg-line xs:grid-cols-2 lg:grid-cols-4",
  kpiCell: "bg-surface px-5 py-5",
  kpiLabel: "text-[12.5px] text-muted",
  kpiValue:
    "mt-2 font-display text-[1.5rem] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink",
  kpiNote: "mt-2.5 text-[11.5px] text-muted",

  card: CARD,
  cardHeader:
    "flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-3.5",
  cardTitle: "font-display text-[13px] font-semibold text-ink",
  cardMeta: "font-mono text-[11px] text-muted",
  cardBody: "px-5 py-3",

  barRow:
    "grid grid-cols-[46px_minmax(0,1fr)_86px] items-center gap-3 border-b border-line/60 py-2 last:border-b-0",
  barLabel: "font-mono text-[11px] text-muted",
  barTrack: "h-[6px] bg-canvas",
  barFill: "h-[6px] bg-brand",
  barValue: "text-right font-mono text-[12px] tabular-nums text-ink",

  listRow:
    "flex items-baseline justify-between gap-4 border-b border-line/60 py-2.5 last:border-b-0",
  listLabel: "text-[13px] text-muted",
  listValue: "font-mono text-[13px] tabular-nums text-ink",

  kpiStack: "mt-2 space-y-1.5",
  kpiAmount: "flex items-baseline gap-2 leading-none",
  kpiAmountValue:
    "font-display text-[1.3rem] font-semibold tracking-[-0.02em] tabular-nums text-ink",
  kpiAmountCode: "font-mono text-[9.5px] tracking-[0.04em] text-muted",

  barValueStack: "space-y-0.5 text-right",
  barValueSmall: "font-mono text-[11px] tabular-nums text-ink",

  splitTable: "w-full text-left",
  splitHeaderCell: "pb-2 text-[11px] font-medium text-muted",
  splitHeaderCellRight: "pb-2 text-right text-[11px] font-medium text-muted",
  splitRow: "border-b border-line/60 last:border-b-0",
  splitCell: "py-2.5 text-[12.5px] text-ink",
  splitCode: "font-mono text-[11px] tracking-[0.04em] text-muted",
  splitCellMono:
    "py-2.5 text-right font-mono text-[12px] tabular-nums text-ink",
  splitCellMuted:
    "py-2.5 text-right font-mono text-[12px] tabular-nums text-muted",

  currencyRow: "flex flex-wrap gap-2",
  currencyChip:
    "flex items-baseline gap-2 rounded-[2px] border border-line px-3 py-1.5",
  currencyCode: "font-mono text-[10.5px] text-muted",
  currencyAmount: "font-mono text-[12.5px] tabular-nums text-ink",

  lockedBox: CARD + " px-6 py-12 text-center",
  lockedTitle: "font-display text-[16px] font-semibold text-ink",
  lockedCopy: "mx-auto mt-2 max-w-[48ch] text-[13.5px] leading-relaxed text-muted",
  lockedButton: BTN_PRIMARY + " mt-5",

  loadingBox: "border border-line bg-surface px-5 py-10 text-[13.5px] text-muted",
  errorBox: "border border-rose-200 bg-rose-50 px-5 py-4 text-[13px] text-rose-800",
  errorButton:
    "mt-3 inline-flex items-center gap-2 rounded-md border border-rose-300 bg-surface px-3 py-1.5 text-[12.5px] font-medium text-rose-800 transition hover:border-rose-400",
};

/* ---------- team ---------- */
export const teamStyles = {
  pageContainer: "space-y-6",
  headerTitle: HEADER_TITLE,
  headerSubtitle: HEADER_SUB,

  card: CARD,
  cardHeader:
    "flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-3.5",
  cardTitle: "font-display text-[13px] font-semibold text-ink",
  cardMeta: "font-mono text-[11px] text-muted",

  form: "px-5 py-4",
  formRow: "flex flex-col gap-2 sm:flex-row",
  input: INPUT + " flex-1",
  select: INPUT + " sm:w-[150px]",
  inviteButton: BTN_PRIMARY,

  errorBar:
    "flex flex-wrap items-center justify-between gap-3 border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-800",
  errorAction:
    "shrink-0 rounded-md border border-rose-300 bg-surface px-2.5 py-1 text-[11.5px] font-medium text-rose-800",

  memberRow:
    "flex flex-wrap items-center gap-3 border-b border-line px-5 py-3 last:border-b-0",
  memberIdentity: "min-w-[180px] flex-1",
  memberEmail: "break-all text-[13.5px] font-medium text-ink",
  memberMeta: "mt-0.5 font-mono text-[11px] text-muted",
  roleSelect: INPUT + " w-auto py-1 text-[12px]",

  statusChip: "rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px]",
  statusActive: "border-brand/25 bg-brand-soft text-brand-dark",
  statusInvited: "border-accent/25 bg-accent-soft text-accent-dark",
  statusRevoked: "border-line bg-canvas text-muted",

  rowAction:
    "text-[12px] font-medium text-muted underline decoration-line underline-offset-4 transition hover:text-ink",
  rowDanger:
    "text-[12px] font-medium text-muted/80 underline decoration-line underline-offset-4 transition hover:text-rose-700",

  emptyState: "px-5 py-10 text-[13px] text-muted",
  emptyAction:
    "mt-2 text-[12.5px] font-medium text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand",

  loadingBox: "border border-line bg-surface px-5 py-10 text-[13.5px] text-muted",
};

/* ---------- billing ---------- */
export const billingStyles = {
  pageContainer: "space-y-6",
  headerTitle: HEADER_TITLE,
  headerSubtitle: HEADER_SUB,

  errorBar: "border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-800",

  planBlock: CARD,
  planHeader:
    "flex flex-wrap items-start justify-between gap-4 border-b border-line px-5 py-4",
  planLabel: "text-[11.5px] text-muted",
  planName:
    "mt-1 font-display text-[18px] font-semibold tracking-[-0.01em] text-ink",
  planPrice: "ml-2 font-mono text-[12.5px] text-muted",
  planAction: "shrink-0",
  cancelButton: BTN_SECONDARY,
  resumeButton: BTN_PRIMARY,
  notice:
    "border-b border-line bg-canvas px-5 py-2.5 text-[12px] text-accent-dark",

  usageGrid: "grid grid-cols-2 gap-px bg-line md:grid-cols-4",
  usageCell: "bg-surface px-5 py-4",
  usageLabel: "text-[11.5px] text-muted",
  usageValue: "mt-1.5 font-mono text-[13px] tabular-nums text-ink",

  section: CARD,
  sectionHeader:
    "flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5",
  sectionTitle: "font-display text-[13px] font-semibold text-ink",
  sectionBody: "px-5 py-4",
  sectionCopy: "mt-1 max-w-[54ch] text-[12.5px] leading-relaxed text-muted",

  toggle: "inline-flex items-center gap-1 rounded-md border border-line bg-canvas p-1",
  toggleButton: "rounded-[3px] px-3 py-1 text-[12px] font-medium transition",
  toggleActive: "bg-surface text-ink shadow-sm",
  toggleInactive: "text-muted hover:text-ink",

  planGrid: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
  planCard: "flex flex-col border border-line bg-surface px-4 py-4",
  planCardCurrent: "border-ink",
  planHead: "flex items-start justify-between gap-2",
  planNameSmall: "font-display text-[13px] font-semibold text-ink",
  currentTag:
    "rounded-[2px] bg-brand px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-onbrand",
  planPriceBig:
    "mt-2 font-display text-[1.35rem] font-semibold tabular-nums tracking-[-0.02em] text-ink",
  planPriceUnit: "text-[11.5px] font-normal text-muted",
  planBlurb: "mt-1 flex-1 text-[12px] leading-[1.5] text-muted",
  planCta:
    "mt-4 inline-flex items-center justify-center rounded-md border border-ink/15 px-3 py-1.5 text-[12px] font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-canvas disabled:cursor-not-allowed disabled:opacity-100",
  planCtaCurrent:
    "mt-4 inline-flex items-center justify-center rounded-md border border-line px-3 py-1.5 text-[12px] font-medium text-muted",

  apiNote: "border border-line bg-canvas px-3 py-2.5 text-[12.5px] text-muted",
  keyForm: "mt-3 flex flex-col gap-2 sm:flex-row",
  keyInput: INPUT + " flex-1",
  keyRow:
    "flex items-center justify-between gap-3 border-b border-line px-4 py-2.5 last:border-b-0",
  keyName: "text-[13px] text-ink",
  keyValue: "mt-0.5 break-all font-mono text-[11px] text-muted",
  freshKey:
    "break-all border border-brand/25 bg-brand-soft px-3 py-2 text-[12px] text-brand-dark",
  revokeButton:
    "text-[12px] font-medium text-muted underline decoration-line underline-offset-4 transition hover:text-rose-700",
  keysBox: "mt-3 border border-line",

  loadingBox: "border border-line bg-surface px-5 py-10 text-[13.5px] text-muted",
};

/* ---------- theme toggle ---------- */
export const themeToggleStyles = {
  button:
    "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-ink transition hover:border-ink/30 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-70",
  icon: "h-4 w-4",
};
