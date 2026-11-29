# Calculator teaching update · 29 November 2026

Added in-place explanations, input-specific arithmetic, complete trace tables and hidden model written answers for all homework calculators. Existing blue/white UI and entry points retained. Replaced duplicated inline algorithms with tested pure calculations and a local browser renderer in calculator-tutor.js.

Scope: scheduling (4 algorithms), address translation plus binary check and fixed page table, replacement (4 algorithms including explicit NRU reset/tie assumptions), FAT/inode capacity, disk scheduling with LOOK convention explicit, grouped free list and bitmap. Model written answers are revealed only by the learner; draft text is stored locally. Result snapshots are marked stale when their corresponding inputs change.

Checks: node --test; browser exercises for all five panels and all four page replacement choices; page-fault stop; model reveal; draft restoration after recalculating; desktop and 390px mobile with no document overflow. No browser console errors observed in the scheduling flow.
