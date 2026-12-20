import assert = require('assert')
import { watchUnitAndLog } from '../../../../debug'
import Throw from '../../../../system/f/control/Throw'
import Catch from '../../../../system/f/meta/Catch'
import { system } from '../../../util/system'

const _catch = new Catch(system)
const _throw = new Throw(system)

_catch.play()
_throw.play()

false && watchUnitAndLog(_catch)
false && watchUnitAndLog(_throw)

_throw.push('message', 'bafum!')

assert.equal(_throw.getErr(), 'bafum!')

_catch.push('unit', _throw)

assert.equal(_throw.getErr(), 'bafum!')

assert.equal(_throw.err(), 'bafum!')

assert.equal(_catch.peak('err'), 'bafum!')

assert.equal(_catch.take('err'), 'bafum!')

assert.equal(_throw.err(), null)

_throw.push('message', 'grrr!')

assert.equal(_throw.getErr(), 'grrr!')

assert.equal(_throw.err(), 'grrr!')

assert.equal(_catch.peak('err'), 'grrr!')

_catch.takeInput('unit')

assert.equal(_catch.peak('err'), null)

assert.equal(_throw.getErr(), 'grrr!')

_catch.push('unit', _throw)

assert.equal(_throw.getErr(), 'grrr!')

assert.equal(_throw.err(), 'grrr!')

assert.equal(_catch.peak('err'), 'grrr!')

assert.equal(_catch.take('err'), 'grrr!')

assert.equal(_throw.err(), null)
