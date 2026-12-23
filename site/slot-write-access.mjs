import {splitSlotModel} from './slot-model.mjs';

const readOnly=/^(?:(?:Session en )?lecture seule|read-only(?: session)?)(?:[.!]?|\s*[:·]\s+\S.*)$/iu;

// Keep permissions distinct from unknown-attribution and review/test waits.
export function isReadOnlySlot(slot,freshness){
 return !freshness?.stale&&!freshness?.expired&&slot?.state==='waiting'&&slot.role!=='git'
  &&readOnly.test(splitSlotModel(slot.label).label.trim());
}

export const readOnlyReason='This session cannot write to its workspace.';
