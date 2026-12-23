import { METHOD, METHOD_TYPES, MethodType } from './client/method'
import { $map } from './constant/$map'
import { Moment } from './debug/Moment'
import { Callback } from './types/Callback'
import { Dict } from './types/Dict'
import { Unlisten } from './types/Unlisten'
import { uuid } from './util/id'
import { mapObjKV, mapObjVK } from './util/object'

export function proxy<T extends object>(
  obj: T,
  filters: Record<MethodType, Set<string>>
): T {
  const id = uuid()

  function attach<T extends object>(
    obj: T,
    filters: Record<MethodType, Set<string>>,
    depth: number
  ) {
    const { call, watch, ref } = filters

    return new Proxy(obj, {
      get: (target, name: string) => {
        if (name === '__wrapped') {
          return true
        }

        const value = target[name]

        if (call.has(name)) {
          return (...args: any[]) => {
            return value.call(target, ...args, id)
          }
        } else if (watch.has(name)) {
          return (data: any, callback: Callback<any>): Unlisten => {
            return value.call(target, data, (moment: Moment) => {
              if (moment.id === id) {
                return
              }

              callback(moment)
            })
          }
        } else if (ref.has(name)) {
          return (data: Dict<any>) => {
            const { detached = true, __ } = data

            const $ref = value.call(target, data)

            if (!$ref) {
              return null
            }

            if ($ref.__wrapped) {
              return $ref
            }

            const filters = interfaceFilters(__)

            if (detached) {
              return proxy($ref, filters)
            } else {
              return attach($ref, filters, depth + 1)
            }
          }
        }

        return value
      },
    })
  }

  return attach(obj, filters, 0)
}

const $set = (array: string[]) => {
  return new Set(array.map($map))
}

const ASYNC_FILTER = mapObjKV(METHOD, (__, filter) => mapObjVK(filter, $set))

const _interface_filter_cache: Dict<Record<MethodType, Set<string>>> = {}

export function interfaceFilters(
  _: string[] = []
): Record<MethodType, Set<string>> {
  const id = _.sort().join('-')

  let filter = _interface_filter_cache[id]

  if (filter) {
    return filter
  }

  filter = {
    get: new Set(),
    call: new Set(),
    watch: new Set(),
    ref: new Set(),
  }

  for (const __ of ['$', ..._]) {
    for (const type of METHOD_TYPES) {
      const FILTER = ASYNC_FILTER[__][type]

      for (const name of FILTER) {
        filter[type].add(name)
      }
    }
  }

  _interface_filter_cache[id] = filter

  return filter
}

export function proxyWrap<T extends object>(obj: T, _: string[] = []): T {
  const filters = interfaceFilters(_)

  return proxy(obj, filters)
}
