import { addListeners } from '../../../../../client/addListener'
import {
  ANIMATION_T_MS,
  ifLinearTransition,
  linearTransition,
} from '../../../../../client/animation/animation'
import { classnames } from '../../../../../client/classnames'
import {
  colorNameToHex,
  colorToHex,
  setAlpha,
} from '../../../../../client/color'
import { Component } from '../../../../../client/component'
import { mergePropStyle } from '../../../../../client/component/mergeStyle'
import { Context, setTheme } from '../../../../../client/context'
import { preventContextMenu } from '../../../../../client/contextMenu'
import { Element } from '../../../../../client/element'
import { makeCustomListener } from '../../../../../client/event/custom'
import { makeInputListener } from '../../../../../client/event/input'
import { graphComponentFromId } from '../../../../../client/graphComponentFromSpec'
import { parentElement } from '../../../../../client/platform/web/parentElement'
import {
  COLOR_NONE,
  defaultThemeColor,
  Theme,
  themeBackgroundColor,
} from '../../../../../client/theme'
import { LINK_DISTANCE } from '../../../../../constant/LINK_DISTANCE'
import { System } from '../../../../../system'
import { Dict } from '../../../../../types/Dict'
import { Unlisten } from '../../../../../types/Unlisten'
import { ID_SWITCH } from '../../../../_ids'
import Div from '../../Div/Component'
import Frame from '../../Frame/Component'
import Parent from '../../Parent/Component'
import Color from '../../value/Color/Component'
import Cabinet from '../Cabinet/Component'
import IconButton from '../IconButton/Component'
import Minimap, { MINIMAP_HEIGHT, MINIMAP_WIDTH } from '../Minimap/Component'
import Modes from '../ModeSelector/Component'
import Search from '../Search/Component'

export interface Props {
  className?: string
  style?: Dict<string>
  animated?: boolean
}

export const DEFAULT_UNIT_ID = 'unit'

export const DEFAULT_STYLE = {
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
}

export default class GUI extends Element<HTMLDivElement, Props> {
  public _container: Frame
  public _control: Frame
  public _main: Div
  public _gui: Div
  public _background: Div
  public _search: Search
  public _modes: Modes
  public _cabinet: Cabinet
  public _minimap: Minimap
  public _color_picker: Color
  public _color_palette: Div
  public _theme_picker: Component<HTMLDivElement>
  public _share: Div
  public _import: IconButton
  public _folder: IconButton
  public _export: IconButton
  public _history: Div

  private _hidden = true

  private _manually_changed_color: boolean = false
  private _manually_selected_theme: Theme

  private _dock_x: number = 0
  private _dock_y: number = 0

  constructor($props: Props, $system: System) {
    super($props, $system)

    const { className, style = {}, animated = true } = this.$props

    const modes = new Modes(
      {
        className: 'graph-gui-crud',
        style: {
          position: 'absolute',
          top: '50%',
          left: '0px',
          transform: 'translate(0%, -50%)',
          backgroundColor: 'none',
        },
      },
      this.$system
    )

    this._modes = modes

    const search = new Search(
      {
        style: {
          position: 'absolute',
          bottom: '0',
          left: '50%',
          transform: 'translate(-50%, 0%)',
          backgroundColor: 'none',
        },
      },
      this.$system
    )

    this._search = search

    const minimap = new Minimap(
      {
        width: MINIMAP_WIDTH,
        height: MINIMAP_HEIGHT,
        nodes: {},
        links: {},
        style: {
          position: 'absolute',
          width: '100%',
          height: '100%',
          touchAction: 'none',
        },
        padding: 1 * LINK_DISTANCE,
      },
      this.$system
    )

    this._minimap = minimap

    const history_tree = new Div(
      {
        style: {
          position: 'absolute',
          width: `${MINIMAP_HEIGHT}px`,
          height: `${MINIMAP_HEIGHT * 1.5}`,
          touchAction: 'none',
        },
      },
      this.$system
    )

    this._history = history_tree

    const { component: theme_picker } = graphComponentFromId(
      this.$system,
      ID_SWITCH,
      {
        style: {
          height: '26px',
          marginBottom: '3px',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'currentColor',
          borderRadius: '3px',
          backgroundColor: COLOR_NONE,
          cursor: 'pointer',
        },
        sliderStyle: {
          borderRadius: '1.5px',
          cursor: 'pointer',
          transition: ifLinearTransition(animated, 'left', 'background-color'),
        },
      }
    )
    theme_picker.addEventListener(
      makeInputListener((light: boolean) => {
        const theme: Theme = light ? 'light' : 'dark'

        this._manually_selected_theme = theme

        this._set_frame_theme(theme)
      })
    )
    this._theme_picker = theme_picker

    const color_picker = new Color(
      {
        value: '#ffffff',
        style: {
          position: 'relative',
          height: '42px',
          width: '100%',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'currentColor',
          borderRadius: '3px',
          boxSizing: 'border-box',
        },
        attr: {
          tabindex: '-1',
        },
      },
      this.$system
    )
    color_picker.addEventListener(
      makeInputListener((data) => {
        this._manually_changed_color = true

        this._set_frame_color(data)

        this._refresh_color()
      })
    )
    this._color_picker = color_picker

    const color_palette = new Div(
      {
        style: {
          className: 'gui-color-palette',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        },
      },
      this.$system
    )
    color_palette.appendChild(theme_picker)
    color_palette.appendChild(color_picker)
    this._color_palette = color_palette

    const folder_button = new IconButton(
      {
        icon: 'folder',
        style: {
          width: '21px',
          height: '21px',
          padding: '6px',
        },
      },
      this.$system
    )

    this._folder = folder_button

    const export_button = new IconButton(
      {
        icon: 'upload',
        style: {
          width: '21px',
          height: '21px',
          padding: '6px',
        },
      },
      this.$system
    )

    this._export = export_button

    const import_button = new IconButton(
      {
        icon: 'import',
        style: {
          width: '21px',
          height: '21px',
          padding: '6px',
        },
      },
      this.$system
    )

    this._import = import_button

    const share = new Div(
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          height: 'fit-content',
        },
      },
      this.$system
    )
    share.appendChild(export_button)
    share.appendChild(import_button)
    share.preventDefault('mousedown')
    share.preventDefault('touchdown')
    this._share = share

    const cabinet = new Cabinet(
      {
        className: 'graph-gui-cabinet',
        style: {
          backgroundColor: 'none',
        },
      },
      this.$system
    )
    cabinet.addEventListener(
      makeCustomListener(
        'draweractive',
        ({ drawerId }: { drawerId: string }) => {
          if (drawerId === 'theme') {
            setTheme(this._container.$$context, 'light')
          }
        }
      )
    )
    cabinet.addEventListener(
      makeCustomListener(
        'drawerinactive',
        ({ drawerId }: { drawerId: string }) => {
          if (drawerId === 'theme') {
            setTheme(this._container.$$context, 'dark')
          }
        }
      )
    )

    this._cabinet = cabinet

    const background = new Div(
      {
        className: 'gui-background',
        style: {
          position: 'absolute',
          top: '0px',
          left: '0px',
          width: '100%',
          height: '100%',
        },
      },
      this.$system
    )
    this._background = background

    const main = new Parent(
      {
        className: 'gui-main',
        style: {},
      },
      this.$system
    )
    this._main = main

    const control = new Frame(
      {
        className: 'gui-control',
        style: {
          position: 'absolute',
          left: `0px`,
          top: '0px',
          overflow: 'visible',
          background: 'none',
          transition: linearTransition('left', 'width', 'height', 'opacity'),
        },
      },
      this.$system
    )
    control.registerParentRoot(main)
    control.registerParentRoot(modes)
    control.registerParentRoot(search)
    control.registerParentRoot(cabinet)
    this._control = control

    const foreground = new Div(
      {
        className: 'gui-foreground',
        style: {
          position: 'absolute',
          top: '0px',
          left: '0px',
          pointerEvents: 'none',
        },
      },
      this.$system
    )

    const gui = new Div(
      {
        className: classnames('gui', className),
        style: {
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
        },
      },
      this.$system
    )
    gui.registerParentRoot(background)
    gui.registerParentRoot(control)
    gui.registerParentRoot(foreground)
    this._gui = gui

    preventContextMenu(gui)

    const container = new Frame(
      {
        className: classnames('gui-root', className),
        style: {
          ...DEFAULT_STYLE,
          ...style,
          backgroundColor: '',
          background: '',
        },
      },
      this.$system
    )
    container.registerParentRoot(gui)
    this._container = container

    this._container.$ref['control'] = this
    this._container.$ref['cabinet'] = cabinet
    this._container.$ref['folder'] = folder_button
    this._container.$ref['export'] = export_button
    this._container.$ref['import'] = import_button
    this._container.$ref['minimap'] = minimap
    this._container.$ref['history'] = history_tree
    this._container.$ref['modes'] = modes
    this._container.$ref['search'] = search

    const $element = parentElement($system)

    this.$element = $element
    this.$slot['default'] = main
    this.$slot['1'] = background
    this.$slot['2'] = foreground
    this.$slotId = {
      default: 'main',
      '1': 'background',
      '2': 'foreground',
    }
    this.$slotTarget = {
      default: 'default',
      '1': 'default',
      '2': 'default',
    }

    this.$unbundled = false
    this.$primitive = true

    this.setSubComponents({
      background,
      main,
      gui,
      modes,
      search,
      cabinet,
      control,
      foreground,
      container,
    })

    this.registerRoot(container)

    this.addEventListeners([
      makeCustomListener('dock-move', ({ dy = 0, dx = 0 }) => {
        this._dock_x = dx
        this._dock_y = dy

        mergePropStyle(control, {
          left: `${dx}px`,
          width: `calc(100% - ${dx}px)`,
          height: `calc(100% - ${dy}px)`,
        })

        mergePropStyle(background, {
          paddingBottom: `${dy / 2}px`,
          paddingLeft: `${dx / 2}px`,
          transition: linearTransition('padding-bottom', 'padding-left'),
        })

        mergePropStyle(search, {
          transform: this._hidden
            ? `translate(-50%, calc(100% + ${this._dock_y}px))`
            : 'translate(-50%, 0%)',
        })

        mergePropStyle(modes, {
          transform: this._hidden
            ? `translate(calc(-100% - ${this._dock_x}px), -50%)`
            : `translate(0%, -50%)`,
        })

        if (dy > 0) {
          mergePropStyle(search, {
            borderBottomWidth: '1px',
            borderBottomStyle: 'solid',
            borderBottomColor: 'currentColor',
            borderBottomLeftRadius: '3px',
            borderBottomRightRadius: '3px',
            transition: linearTransition(
              'border-bottom-color',
              'border-bottom-left-radius',
              'border-bottom-right-radius'
            ),
          })
        }
        if (dx > 0) {
          mergePropStyle(modes, {
            borderLeftWidth: '1px',
            borderLeftStyle: 'solid',
            borderLeftColor: 'currentColor',
            borderTopLeftRadius: '3px',
            borderBottomLeftRadius: '3px',
            transition: linearTransition(
              'border-left-color',
              'border-left-top-radius',
              'border-left-bottom-radius'
            ),
          })
        }
      }),
      makeCustomListener('dock-leave', () => {
        mergePropStyle(control, {
          left: `${0}px`,
          width: '100%',
          height: `100%`,
        })
        mergePropStyle(search, {
          borderBottomWidth: '1px',
          borderBottomStyle: 'solid',
          borderBottomColor: '#00000000',
          borderBottomLeftRadius: '0px',
          borderBottomRightRadius: '0px',
        })
        mergePropStyle(modes, {
          borderLeftWidth: '1px',
          borderLeftStyle: 'solid',
          borderLeftColor: '#00000000',
          borderTopLeftRadius: '0px',
          borderBottomLeftRadius: '0px',
        })
      }),
    ])
  }

  private _color = (): string => {
    const { $theme, $color } = this.$context
    const { style = {} } = this.$props

    const { color } = style

    if (color) {
      return color
    }

    if (this._manually_changed_color) {
      const color_from_picker = this._color_picker.getProp('value')

      if (color_from_picker) {
        return color_from_picker
      }
    } else if (this._manually_selected_theme) {
      const default_theme_color = defaultThemeColor(
        this._manually_selected_theme
      )

      return default_theme_color
    }

    if ($color) {
      return $color
    }

    // let { color = 'currentColor' } = style

    return 'currentColor'
  }

  private _control_background_color = (): string => {
    const backgroundColor = this._background_color()

    if (!backgroundColor) {
      return ''
    }

    const controlBackgroundColor = setAlpha(backgroundColor, 0.75)

    return controlBackgroundColor
  }

  private _background_color = (): string => {
    const { style = {} } = this.$props

    const { $theme } = this._container.$$context

    const theme = this._manually_selected_theme ?? $theme

    let backgroundColor =
      style.backgroundColor ?? style.background ?? themeBackgroundColor(theme)

    backgroundColor = colorNameToHex(backgroundColor)

    const backgroundColorHex = colorToHex(backgroundColor)

    return backgroundColorHex
  }

  private _refresh_pointer_events = (): void => {
    const { style = {} } = this.$props

    const pointerEvents = style.pointerEvents === 'none' ? 'inherit' : 'all'

    mergePropStyle(this._modes, {
      pointerEvents,
    })
    mergePropStyle(this._search, {
      pointerEvents,
    })
    mergePropStyle(this._cabinet, {
      pointerEvents,
    })
  }

  private _refresh_color = (): void => {
    const color = this._color()

    const backgroundColor = this._control_background_color()

    mergePropStyle(this._cabinet, {
      backgroundColor,
      color,
    })
    mergePropStyle(this._modes, {
      backgroundColor,
      color,
    })
    mergePropStyle(this._search, {
      backgroundColor,
      color,
    })
    mergePropStyle(this._minimap, {
      color,
    })
  }

  onPropChanged(prop: string, current: any): void {
    // console.log('GUI', 'onPropChanged', prop, current)

    if (prop === 'style') {
      const color = this._color()

      this._container.setProp('style', {
        ...DEFAULT_STYLE,
        color,
        ...current,
        backgroundColor: '',
        background: '',
      })

      this._refresh_pointer_events()
      this._refresh_color()
    }
  }

  private _init: boolean = false

  private _context_unlisten: Unlisten

  onMount() {
    // console.log('GUI', 'onMount')
    if (!this._init) {
      const { $height } = this.$context

      const cy = $height / 2

      this._cabinet.addDrawers({
        minimap: {
          icon: 'graph',
          title: 'minimap',
          component: this._minimap,
          active: false,
          width: MINIMAP_WIDTH,
          height: MINIMAP_HEIGHT,
          state: { y: cy - 82.765 },
          shortcut: 'm',
        },
        color: {
          icon: 'palette',
          title: 'color',
          component: this._color_palette,
          active: false,
          width: 60,
          height: 72,
          state: { y: cy - 17.5 },
        },
        file: {
          icon: 'share-2',
          title: 'share',
          component: this._share,
          active: false,
          width: 30,
          height: 68,
          state: { y: cy + 47.765 },
        },
      })

      this._init = true

      if (this._hidden) {
        this.hide(false)
      }
    }

    this._context_unlisten = addListeners(this.$context, [
      makeCustomListener('themechanged', this._on_context_theme_changed),
      makeCustomListener('colorchanged', this._on_context_color_changed),
    ])

    this._refresh_color()
  }

  onUnmount($context: Context) {
    // console.log('GUI', 'onUnmount')

    this._context_unlisten()
  }

  private _set_frame_color = (color: string) => {
    this._container.setProp('color', color)
    this._control.setProp('color', color)

    this._refresh_color()

    this._gui.dispatchEvent('color', color)
  }

  private _set_frame_theme = (theme: Theme) => {
    this._container.setProp('theme', theme)
    this._control.setProp('theme', theme)

    if (!this._manually_changed_color) {
      const default_theme_color = defaultThemeColor(theme)

      this._set_frame_color(default_theme_color)

      this._color_picker.setProp('value', default_theme_color)
    }

    this._refresh_color()

    this._gui.dispatchEvent('theme', theme)
  }

  private _on_context_theme_changed = (): void => {
    this._refresh_color()
  }

  private _on_context_color_changed = (): void => {
    this._refresh_color()
  }

  public hide(animate: boolean = false): void {
    // console.log('GUI', 'hide', animate)

    this._hidden = true

    this.hide_background(animate)
    this.hide_search(animate)
    this.hide_modes(animate)
    this.hide_cabinet(animate)
  }

  public is_hidden(): boolean {
    return this._hidden
  }

  private _animate_background = (
    style: Dict<string>,
    animate: boolean
  ): void => {
    const duration = animate ? ANIMATION_T_MS : 0
    const fill = 'forwards'

    this._background.$element?.animate?.(style, {
      duration,
      fill,
    })
  }

  private _animate_search = (style: Dict<string>, animate: boolean) => {
    const duration = animate ? ANIMATION_T_MS : 0
    const fill = 'forwards'

    if (this._search_animation) {
      this._search_animation.pause()
      this._search_animation.commitStyles()
    }

    this._search_animation = this._search._search.$element?.animate?.(style, {
      duration,
      fill,
    })
  }

  public hide_background = (animate: boolean): void => {
    // this._animate_background(
    //   {
    //     opacity: '0.25',
    //   },
    //   animate
    // )
    mergePropStyle(this._background, {
      opacity: '0.5',
      transition: ifLinearTransition(animate, 'opacity'),
    })
  }

  public hide_search = (animate: boolean): void => {
    // this._animate_search(
    //   {
    //     transform: 'translate(-50%, 100%)',
    //   },
    //   animate
    // )
    mergePropStyle(this._search, {
      transform: `translate(-50%, calc(100% + ${this._dock_y}px))`,
      transition: ifLinearTransition(animate, 'transform'),
    })
  }

  private _modes_animation: Animation
  private _search_animation: Animation

  private _animate_modes = (style: Dict<string>, animate: boolean): void => {
    const duration = animate ? ANIMATION_T_MS : 0
    const fill = 'forwards'

    if (this._modes_animation) {
      this._modes_animation.pause()
      this._modes_animation.commitStyles()
    }

    this._modes_animation = this._modes._modes.$element.animate?.([style], {
      duration,
      fill,
    })
  }

  public hide_modes = (animate: boolean = true): void => {
    // this._animate_modes(
    //   {
    //     transform: 'translate(-100%, -50%)',
    //   },
    //   animate
    // )
    mergePropStyle(this._modes, {
      transform: `translate(calc(-100% - ${this._dock_x}px), -50%)`,
      transition: ifLinearTransition(animate, 'transform'),
    })
  }

  public hide_cabinet = (animate: boolean): void => {
    this._cabinet.hide(animate)
  }

  public show_background = (animate: boolean): void => {
    // this._animate_background(
    //   {
    //     opacity: '1',
    //   },
    //   animate
    // )
    mergePropStyle(this._background, {
      opacity: '1',
      transition: ifLinearTransition(animate, 'opacity'),
    })
  }

  public show_search = (animate: boolean): void => {
    // this._animate_search(
    //   {
    //     transform: 'translate(-50%, 0%)',
    //   },
    //   animate
    // )
    mergePropStyle(this._search, {
      transform: 'translate(-50%, 0%)',
      transition: ifLinearTransition(animate, 'transform'),
    })
  }

  public show_modes = (animate: boolean): void => {
    // this._animate_modes(
    //   {
    //     transform: 'translate(0%, -50%)',
    //   },
    //   animate
    // )
    mergePropStyle(this._modes, {
      transform: 'translate(0%, -50%)',
      transition: ifLinearTransition(animate, 'transform'),
    })
  }

  public show_cabinet = (animate: boolean): void => {
    this._cabinet.show(animate)
  }

  public show_tooltips = (): void => {
    this._modes.show_tooltips()
    this._cabinet.show_tooltips()
    this._search.showTooltip()
  }

  public hide_tooltips = (): void => {
    this._modes.hide_tooltips()
    this._cabinet.hide_tooltips()
    this._search.hideTooltip()
  }

  public show(animate: boolean): void {
    // console.log('GUI', 'show', animate)

    this._hidden = false

    this.show_background(animate)

    this.show_search(animate)
    this.show_modes(animate)
    this.show_cabinet(animate)
  }
}
