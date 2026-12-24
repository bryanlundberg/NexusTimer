import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Textarea } from '@/components/ui/textarea'
import { CopyGlyph, CubeGlyph, SwapGlyph, LinkGlyph, LinkOffGlyph, TrashGlyph } from '@/components/ui/glyph-icons'
import { useTranslations } from 'next-intl'
import { QaBookmarkIcon, QaMoreIcon, QaCommentIcon } from '@/components/ui/quick-action-icons'
import { useQueryState } from 'nuqs'
import { useSession } from '@/shared/model/useSession'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import useQuickActions from '@/features/manage-solves/model/useQuickActions'
import { Solve } from '@/entities/solve/model/types'
import { STATES } from '@/shared/const/states'
import { SolveTab } from '@/shared/types/enums'
import { cn } from '@/shared/lib/utils'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useSharedSolveActions } from '@/features/share-solve/model/useSharedSolveActions'
import { useMySharedIds } from '@/entities/shared-solve/model/useMySharedIds'
import { Kbd } from '@/components/ui/kbd'
import { useIsShortcutFree } from '@/features/timer/model/useIsShortcutFree'

const COMMENT_MAX_LENGTH = 200

interface QuickActionsProps {
  solve: Solve | null
  hideCopyButton?: boolean
  hideMoveToHistory?: boolean
  hideTransferCollection?: boolean
  variant?: 'default' | 'modal'
  onDeleteSolve?: () => void
}

export default function QuickActions({
  solve,
  hideCopyButton = false,
  hideMoveToHistory = false,
  hideTransferCollection = false,
  variant = 'default',
  onDeleteSolve = () => {}
}: QuickActionsProps) {
  const t = useTranslations('Index')
  const [tabMode] = useQueryState(STATES.SOLVES_PAGE.TAB_MODE.KEY, {
    defaultValue: STATES.SOLVES_PAGE.TAB_MODE.DEFAULT_VALUE
  })
  const {
    handleTogglePlus2,
    handleDeleteSolve,
    handleToggleBookmark,
    handleToggleDNF,
    handleMoveToHistorial,
    handleTransferCollection,
    handleClipboard,
    handleUpdateComment
  } = useQuickActions(solve!)
  const isDeleteKeyFree = useIsShortcutFree('Backspace')
  const isPlusTwoKeyFree = useIsShortcutFree('Digit2')
  const isDnfKeyFree = useIsShortcutFree('KeyD')
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [commentOpen, setCommentOpen] = useState(false)
  const [commentDraft, setCommentDraft] = useState('')
  const { data: session } = useSession()
  const category = useTimerStore(
    (state) => state.cubes?.find((cube) => cube.id === solve?.cubeId)?.category ?? state.selectedCube?.category
  )
  const { ids: sharedIds } = useMySharedIds(variant === 'modal')
  const { share, unshare, copyLink } = useSharedSolveActions()
  const canSharePublicly = !!session?.user?.id && !!solve && !!category
  const sharedSlug = solve ? sharedIds[solve.id] : undefined

  const handleConfirmDelete = () => {
    handleDeleteSolve()
    onDeleteSolve()
    setConfirmDeleteOpen(false)
  }

  const handleOpenComment = () => {
    setCommentDraft(solve?.comment ?? '')
    setCommentOpen(true)
  }

  const handleSaveComment = async () => {
    await handleUpdateComment(commentDraft.trim())
    setCommentOpen(false)
  }

  const hasSolveMenuItems =
    !hideCopyButton || !hideMoveToHistory || (tabMode === SolveTab.SESSION && !hideTransferCollection)
  const showDropdown = canSharePublicly || hasSolveMenuItems

  const isOk = !solve?.plus2 && !solve?.dnf

  const deleteDialog = (
    <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('solve-details.delete-confirm-title')}</AlertDialogTitle>
          <AlertDialogDescription>{t('solve-details.delete-confirm-desc')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('Inputs.cancel')}</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirmDelete}>{t('tooltips.delete')}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )

  // AlertDialog on purpose: SolveDetails' `preventNestedDismiss` already
  // whitelists role="alertdialog", so nesting this inside it will not dismiss
  // the parent modal. A plain Dialog (role="dialog") would.
  const commentDialog = (
    <AlertDialog open={commentOpen} onOpenChange={setCommentOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('solve-details.comment-title')}</AlertDialogTitle>
          <AlertDialogDescription>{t('solve-details.comment-desc')}</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex flex-col gap-1">
          <Textarea
            autoFocus
            rows={3}
            maxLength={COMMENT_MAX_LENGTH}
            value={commentDraft}
            onChange={(event) => setCommentDraft(event.target.value)}
            placeholder={t('solve-details.comment-placeholder')}
            data-testid="comment-textarea"
          />
          <span className="text-[10px] text-muted-foreground self-end tabular-nums">
            {commentDraft.length}/{COMMENT_MAX_LENGTH}
          </span>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('Inputs.cancel')}</AlertDialogCancel>
          <AlertDialogAction onClick={handleSaveComment} data-testid="comment-save-button">
            {t('Inputs.save')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )

  const commentButton = (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          data-testid="comment-button"
          variant="ghost"
          size="sm"
          className={cn(
            'h-9 min-w-9 sm:h-8 sm:min-w-0',
            solve?.comment ? 'text-primary hover:text-primary' : 'text-muted-foreground'
          )}
          onClick={handleOpenComment}
        >
          <QaCommentIcon className="size-4 sm:size-3.5" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{t('tooltips.comment')}</p>
      </TooltipContent>
    </Tooltip>
  )

  const moreDropdown = showDropdown && (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-9 min-w-9 sm:h-8 sm:min-w-0 text-muted-foreground"
          aria-label={t('tooltips.more-actions')}
          data-testid="more-actions-button"
        >
          <QaMoreIcon className="size-4 sm:size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canSharePublicly && !sharedSlug && (
          <DropdownMenuItem
            data-testid="create-link-button"
            onSelect={() => solve && category && share(solve, category)}
          >
            <LinkGlyph className="mr-2 size-3" /> {t('SharedSolves.create-link')}
          </DropdownMenuItem>
        )}
        {sharedSlug && (
          <>
            <DropdownMenuItem data-testid="copy-link-button" onSelect={() => copyLink(sharedSlug)}>
              <LinkGlyph className="mr-2 size-3" /> {t('SharedSolves.copy-link')}
            </DropdownMenuItem>
            <DropdownMenuItem data-testid="unshare-button" onSelect={() => unshare(sharedSlug)}>
              <LinkOffGlyph className="mr-2 size-3" /> {t('SharedSolves.unshare')}
            </DropdownMenuItem>
          </>
        )}
        {!hideCopyButton && (
          <DropdownMenuItem
            data-testid="copy-solve-button"
            onSelect={(e) => {
              e.preventDefault()
              handleClipboard()
            }}
          >
            <CopyGlyph className="mr-2" /> {t('tooltips.copy')}
          </DropdownMenuItem>
        )}
        {!hideMoveToHistory && (
          <DropdownMenuItem
            data-testid="move-to-history-button"
            onSelect={(e) => {
              e.preventDefault()
              handleMoveToHistorial()
            }}
          >
            <CubeGlyph className="mr-2" />{' '}
            {t(tabMode === SolveTab.SESSION ? 'solve-details.move-to-history' : 'solve-details.move-to-session')}
          </DropdownMenuItem>
        )}
        {tabMode === SolveTab.SESSION && !hideTransferCollection && (
          <DropdownMenuItem
            data-testid="transfer-collection-button"
            onSelect={(e) => {
              e.preventDefault()
              handleTransferCollection()
            }}
          >
            <SwapGlyph size={12} className="mr-2" /> {t('solve-details.transfer-collection')}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  if (variant === 'modal') {
    return (
      <TooltipProvider delayDuration={100}>
        <div
          className="flex items-center justify-between gap-2"
          id="quick-action-buttons"
          data-testid="quick-action-buttons"
        >
          {/* Penalty segmented control */}
          <div className="inline-flex items-center gap-[3px] bg-muted p-[3px] text-xs font-medium dark:bg-muted/50">
            <button
              type="button"
              onPointerDown={() => {
                if (solve?.plus2) handleTogglePlus2()
                else if (solve?.dnf) handleToggleDNF()
              }}
              className={cn(
                'cursor-pointer px-3 py-1 transition-colors',
                isOk
                  ? 'menu-item bg-background text-success dark:bg-muted'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              OK
            </button>
            <button
              type="button"
              data-testid="plus-two-button"
              onPointerDown={() => {
                if (!solve?.plus2) handleTogglePlus2()
              }}
              className={cn(
                'cursor-pointer px-3 py-1 transition-colors',
                solve?.plus2
                  ? 'menu-item bg-background text-destructive dark:bg-muted'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              +2
            </button>
            <button
              type="button"
              data-testid="dnf-button"
              onPointerDown={() => {
                if (!solve?.dnf) handleToggleDNF()
              }}
              className={cn(
                'cursor-pointer px-3 py-1 transition-colors',
                solve?.dnf
                  ? 'menu-item bg-background text-destructive dark:bg-muted'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              DNF
            </button>
          </div>

          {/* Icon cluster */}
          <div className="flex items-center gap-0.5 text-muted-foreground">
            {commentButton}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  data-testid="bookmark-button"
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'h-9 min-w-9 sm:h-8 sm:min-w-0',
                    solve?.bookmark ? 'text-record hover:text-record' : 'text-muted-foreground'
                  )}
                  onPointerDown={handleToggleBookmark}
                >
                  <QaBookmarkIcon className="size-4 sm:size-3.5" fill={solve?.bookmark ? 'currentColor' : 'none'} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('tooltips.bookmark')}</p>
              </TooltipContent>
            </Tooltip>

            {moreDropdown}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  data-testid="delete-solve-button"
                  variant="ghost"
                  size="sm"
                  aria-label={t('tooltips.delete')}
                  className="h-9 min-w-9 text-destructive hover:text-destructive pointer-coarse:h-11 pointer-coarse:min-w-11"
                  onClick={() => setConfirmDeleteOpen(true)}
                >
                  <TrashGlyph className="size-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('tooltips.delete')}</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
        {deleteDialog}
        {commentDialog}
      </TooltipProvider>
    )
  }

  return (
    <TooltipProvider delayDuration={100}>
      <div
        className="flex items-center justify-center gap-1"
        id="quick-action-buttons"
        data-testid="quick-action-buttons"
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              data-testid="delete-solve-button"
              variant="ghost"
              size="sm"
              aria-label={t('tooltips.delete')}
              className="gap-1.5 h-12 min-w-12 sm:h-8 sm:min-w-0 text-muted-foreground hover:text-destructive"
              onClick={() => setConfirmDeleteOpen(true)}
            >
              <TrashGlyph className="size-5 sm:size-4" />
              <span className="hidden sm:inline text-xs">{t('tooltips.delete')}</span>
              {isDeleteKeyFree && (
                <span className="hidden sm:inline-flex">
                  <Kbd>⌫</Kbd>
                </span>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent className="sm:hidden">
            <p>{t('tooltips.delete')}</p>
          </TooltipContent>
        </Tooltip>

        <div className="w-px h-4 bg-border mx-0.5" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              data-testid="plus-two-button"
              variant="ghost"
              size="sm"
              className={cn(
                'gap-1.5 h-12 min-w-12 sm:h-8 sm:min-w-0 text-base sm:text-xs font-medium',
                solve?.plus2 ? 'text-destructive hover:text-destructive' : 'text-muted-foreground'
              )}
              onPointerDown={handleTogglePlus2}
            >
              <span className="sm:hidden">+2</span>
              <span className="hidden sm:inline">{t('tooltips.plus-two')}</span>
              {isPlusTwoKeyFree && (
                <span className="hidden sm:inline-flex">
                  <Kbd>2</Kbd>
                </span>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent className="sm:hidden">
            <p>{t('tooltips.plus-two')}</p>
          </TooltipContent>
        </Tooltip>

        <div className="w-px h-4 bg-border mx-0.5" />

        <Button
          data-testid="dnf-button"
          variant="ghost"
          size="sm"
          className={cn(
            'gap-1.5 h-12 min-w-12 sm:h-8 sm:min-w-0 text-base sm:text-xs font-medium',
            solve?.dnf ? 'text-destructive hover:text-destructive' : 'text-muted-foreground'
          )}
          onPointerDown={handleToggleDNF}
        >
          <span>DNF</span>
          {isDnfKeyFree && (
            <span className="hidden sm:inline-flex">
              <Kbd>D</Kbd>
            </span>
          )}
        </Button>

        {hasSolveMenuItems && (
          <>
            <div className="w-px h-4 bg-border mx-0.5" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-12 min-w-12 sm:h-8 sm:min-w-0 text-muted-foreground"
                  aria-label={t('tooltips.more-actions')}
                  data-testid="more-actions-button"
                >
                  <QaMoreIcon className="size-5 sm:size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!hideCopyButton && (
                  <DropdownMenuItem
                    data-testid="copy-solve-button"
                    onSelect={(e) => {
                      e.preventDefault()
                      handleClipboard()
                    }}
                  >
                    <CopyGlyph className="mr-2" /> {t('tooltips.copy')}
                  </DropdownMenuItem>
                )}
                {!hideMoveToHistory && (
                  <DropdownMenuItem
                    data-testid="move-to-history-button"
                    onSelect={(e) => {
                      e.preventDefault()
                      handleMoveToHistorial()
                    }}
                  >
                    <CubeGlyph className="mr-2" />{' '}
                    {t(
                      tabMode === SolveTab.SESSION ? 'solve-details.move-to-history' : 'solve-details.move-to-session'
                    )}
                  </DropdownMenuItem>
                )}
                {tabMode === SolveTab.SESSION && !hideTransferCollection && (
                  <DropdownMenuItem
                    data-testid="transfer-collection-button"
                    onSelect={(e) => {
                      e.preventDefault()
                      handleTransferCollection()
                    }}
                  >
                    <SwapGlyph size={12} className="mr-2" /> {t('solve-details.transfer-collection')}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>

      <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('solve-details.delete-confirm-title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('solve-details.delete-confirm-desc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Inputs.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>{t('tooltips.delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  )
}
