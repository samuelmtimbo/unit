import assert = require('assert')
import { watchGraphAndLog, watchUnitAndLog } from '../../../debug'
import { fromSpec } from '../../../spec/fromSpec'
import _specs from '../../../system/_specs'
import { GraphSpec } from '../../../types/GraphSpec'
import { system } from '../../util/system'
const spec =
  require('../../../system/core/common/KeysEquals/spec.json') as GraphSpec

const KeysEquals = fromSpec<
  { obj: object; keys: string[] },
  { equals: boolean }
>(spec, _specs)

const keysEquals = new KeysEquals(system)

false && watchUnitAndLog(keysEquals)
false && watchGraphAndLog(keysEquals)

keysEquals.play()

keysEquals.push('obj', {})
keysEquals.push('keys', [])
assert.equal(keysEquals.take('equals'), true)
assert.equal(keysEquals.take('equals'), undefined)

keysEquals.push('obj', { foo: 'bar' })
keysEquals.push('keys', ['foo'])
assert.equal(keysEquals.take('equals'), true)
assert.equal(keysEquals.take('equals'), undefined)
