import { Button, ButtonBase, Tooltip } from '@kolkrabbi/kol-component'

/* KEEP STRIP (plan 109 5.8, shared by 10.5): Keep pins a tool's settings as they stand, each kept one a small picture; a
   press goes back to it. The type lab's Generate and the Editor's generator window both draw it under their preview;
   `thumb(k)` draws a kept one's picture (the host's). */
export default function KeepStrip({ keeps, onKeep, onBack, thumb }) {
  return (
    <div className="flex items-center gap-2 pt-4" data-keeps={keeps.length}>
      <Button size="xs" iconLeft="plus" onClick={onKeep} data-keep>Keep</Button>
      <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
        {keeps.map((k, n) => (
          <Tooltip key={k.id} label={`Back to kept ${n + 1}`}>
            <ButtonBase hover={false} aria-label={`Kept ${n + 1}`} data-kept={n} onClick={() => onBack(k)}
              className="h-8 w-12 shrink-0 overflow-hidden rounded-(--kol-radius-4) bg-surface-primary p-1 hover:outline hover:outline-ui-line">
              {thumb(k)}
            </ButtonBase>
          </Tooltip>
        ))}
      </div>
    </div>
  )
}
