import { Button, InputGroup, MenuDropdown, useMobile } from '@kolkrabbi/kol-component'

/* KOL retired DropdownStepper for an InputGroup with a Button, a MenuDropdown and a Button (kol-ds-ui 04-retirements);
   this hands Labs' category and preset rows and the phone's rail dropdowns to those KOL parts */
export default function DropdownStepper({ value, options = [], onChange, onStep, prevLabel = 'Previous', nextLabel = 'Next', variant, size = 'xs', fused, className = 'min-w-0 flex-1' }) {
  /* on mobile the two arrows stand inside the field, on its fill */
  const side = useMobile() ? 'primary' : variant
  if (options.length < 2) return <MenuDropdown variant={variant} size={size} fused={fused} className={className} value={value} options={options} onChange={onChange} />
  return (
    <InputGroup size={size} className={className}>
      <Button variant={side} size={size} iconOnly="chevron-left" aria-label={prevLabel} onClick={() => onStep?.(-1)} />
      <MenuDropdown variant={variant} size={size} fused={fused} className="min-w-0 flex-1" value={value} options={options} onChange={onChange} />
      <Button variant={side} size={size} iconOnly="chevron-right" aria-label={nextLabel} onClick={() => onStep?.(1)} />
    </InputGroup>
  )
}
