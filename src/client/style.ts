import { NOOP } from '../NOOP'
import { Dict } from '../types/Dict'
import { Unlisten } from '../types/Unlisten'
import { callAll } from '../util/call/callAll'
import { addListener } from './addListener'
import { Component } from './component'
import { makeCustomListener } from './event/custom'
import { makeResizeListener } from './event/resize'
import { camelToDashed } from './id'
import { cssTextToObj, objToCssText } from './rawExtractStyle'

export const isVValue = (value: string) => {
  return (
    typeof value === 'string' && (value.endsWith('vh') || value.endsWith('vw'))
  )
}

function isScopeKey(key: string, value: any): boolean {
  return (
    (typeof value === 'object' && value !== null) ||
    key.startsWith(':') ||
    key.startsWith('&') ||
    key.startsWith('.') ||
    key.startsWith('#') ||
    key.startsWith('[') ||
    key.startsWith('@')
  )
}

function normalizeSelector(selector: string): string {
  if (selector.startsWith(':') && !selector.startsWith(':scope')) {
    return `:scope${selector}`
  }
  if (selector.startsWith('&')) {
    return `:scope${selector.slice(1)}`
  }
  return selector
}

function buildScopeCss(baseStyle: Dict<string>, rules: Dict<any>): string {
  const blocks: string[] = []

  const baseCss = objToCssText(baseStyle)
  if (baseCss) {
    blocks.push(`:scope {\n  ${baseCss}\n}`)
  }

  const pseudoBlocks: string[] = []
  const otherBlocks: string[] = []

  for (const selector in rules) {
    const rule = rules[selector]

    if (typeof rule === 'object' && rule !== null) {
      const inner = objToCssText(rule)
      if (!inner) continue

      const normalized = normalizeSelector(selector)
      const block = `${normalized} {\n  ${inner}\n}`

      if (normalized.startsWith(':scope:')) {
        pseudoBlocks.push(block)
      } else {
        otherBlocks.push(block)
      }
    }
  }

  blocks.push(...otherBlocks, ...pseudoBlocks)

  if (blocks.length === 0) {
    return ''
  }

  return `@scope {\n${blocks.join('\n')}\n}`
}

function getStyleTag(
  $element: HTMLElement | SVGElement
): HTMLStyleElement | null {
  const firstChild = $element.firstElementChild
  return firstChild && firstChild.tagName === 'STYLE'
    ? (firstChild as HTMLStyleElement)
    : null
}

function updateStyleTag(
  component: Component<any>,
  $element: HTMLElement | SVGElement,
  css: string
) {
  let styleTag = getStyleTag($element)

  if (!css) {
    if (styleTag) {
      styleTag.remove()
    }
    return
  }

  if (!styleTag) {
    const {
      api: { document },
    } = component.$system

    styleTag = document.createElement('style')

    styleTag.textContent = css

    $element.prepend(styleTag)
    return
  }

  if (styleTag.textContent !== css) {
    styleTag.textContent = css
  }
}

export function reactToFrameSize(
  value: string,
  component: Component,
  setValue: (value: number) => void
): Unlisten {
  let unlistenComponent = NOOP
  let unlistenContext = NOOP

  const vh = value.endsWith('vh')
  const vw = value.endsWith('vw')

  if (vw || vh) {
    component.addMountListener()
    component.addUnmountListener()

    const percent = parseFloat(value.replace('vh', '').replace('vw', '')) / 100

    const resize = ({ width, height }) => {
      setValue(vw ? width * percent : height * percent)
    }

    const resizeListener = makeResizeListener(resize)

    const immediateResize = () => {
      const { $width: width, $height: height } = component.$context

      resize({ width, height })
    }

    const addContextListener = () => {
      const { $context } = component

      unlistenContext = addListener($context, resizeListener)
    }

    const removeContextListener = () => {
      unlistenContext()

      unlistenContext = NOOP
    }

    if (component.$mounted) {
      addContextListener()

      immediateResize()
    }

    unlistenComponent = component.addEventListeners([
      makeCustomListener('mount', () => {
        immediateResize()

        if (unlistenContext) {
          unlistenContext()
        }

        addContextListener()
      }),
      makeCustomListener('unmount', removeContextListener),
    ])

    const unlistenMount = () => {
      component.removeMountListener()
      component.removeUnmountListener()
    }

    return callAll([removeContextListener, unlistenComponent, unlistenMount])
  }

  return NOOP
}

export function applyDynamicStyle(
  component: Component<any>,
  $element: HTMLElement | SVGElement,
  style: Dict<any>
): Unlisten {
  const baseStyle: Dict<string> = {}
  const scopeRules: Dict<any> = {}
  let hasScopeRules = false

  for (const key in style) {
    const value = style[key]

    if (isScopeKey(key, value)) {
      scopeRules[key] = value
      hasScopeRules = true
    } else {
      baseStyle[key] = value
    }
  }

  let { fontSize, width, height } = baseStyle

  let styleUnlisten = component.$propUnlisten['style']

  if (styleUnlisten) {
    styleUnlisten()

    delete component.$propUnlisten['style']
  }

  const unlistenAll: Unlisten[] = []

  if (typeof fontSize === 'number') {
    fontSize = `${fontSize}px`
    baseStyle.fontSize = fontSize
  }

  const set = (name: string, value: number) => {
    if (component.$moving) {
      return
    }

    const px = value + 'px'

    style[name] = px
    baseStyle[name] = px

    if (hasScopeRules) {
      updateStyleTag(component, $element, buildScopeCss(baseStyle, scopeRules))
    } else {
      component.$element.style[name] = px
    }
  }

  if (fontSize && isVValue(fontSize)) {
    delete baseStyle.fontSize

    unlistenAll.push(
      reactToFrameSize(fontSize, component, (value) => {
        set('fontSize', value)
      })
    )
  }

  if (width && isVValue(width)) {
    delete baseStyle.width

    unlistenAll.push(
      reactToFrameSize(width, component, (value) => {
        set('width', value)
      })
    )
  }

  if (height && isVValue(height)) {
    delete baseStyle.height

    unlistenAll.push(
      reactToFrameSize(height, component, (value) => {
        set('height', value)
      })
    )
  }

  if (hasScopeRules) {
    if ($element.style.cssText) {
      removeStyle($element)
    }
    updateStyleTag(component, $element, buildScopeCss(baseStyle, scopeRules))
  } else {
    updateStyleTag(component, $element, '')
    applyStyle($element, baseStyle)
  }

  styleUnlisten = callAll(unlistenAll)

  component.$propUnlisten['style'] = styleUnlisten

  return styleUnlisten
}

export function removeStyle(element: HTMLElement | SVGElement) {
  element.style.cssText = ''
}

export function applyStyle(
  element: HTMLElement | SVGElement,
  style: Dict<string>
) {
  element.style.cssText = objToCssText(style)
}

export function getStyleObj(element: HTMLElement | SVGElement): Dict<string> {
  return cssTextToObj(element.style.cssText)
}

export function mergeStyle(
  element: HTMLElement | SVGElement,
  style: Dict<string>
) {
  const current = getStyleObj(element)

  for (const key in style) {
    const value = style[key]

    current[camelToDashed(key)] = value
  }

  applyStyle(element, current)
}
