import { test } from 'node:test'
import { checkShard } from './synth.shared.js'

test('sounds render, stay finite and never clip (3/4)', () => checkShard(2))
