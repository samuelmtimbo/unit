import { namespaceURI } from '../../../../../client/component/namespaceURI'
import { SVGElement_ } from '../../../../../client/svg'
import { System } from '../../../../../system'
import { Dict } from '../../../../../types/Dict'

export interface Props {
  className?: string
  style?: Dict<string>
  attr?: Dict<string>
}

export default class SVGTitle extends SVGElement_<SVGTitleElement, Props> {
  constructor($props: Props, $system: System) {
    super(
      $props,
      $system,
      $system.api.document.createElementNS(namespaceURI, 'title'),
      {},
      {},
      {}
    )

    const { className } = this.$props

    if (className) {
      this.$element.classList.add(className)
    }
  }
}
