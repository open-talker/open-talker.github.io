// Works out which buttons show at each level, and how big each one can be.
// SPDX-License-Identifier: GPL-3.0-only
//
// A board is split into blocks of 2 rows by 2 columns. When the other places in its block are empty, a button grows
// to fill them. It always still covers its own permanent place, so nothing a person has learned ever moves.

export const visibleAt = (buttons, level) => buttons.filter((button) => button.level <= level);

export function arrange(buttons) {
  const taken = new Set(buttons.map(({ row, col }) => `${row},${col}`));
  const free = (row, col) => !taken.has(`${row},${col}`);
  return buttons.map((button) => {
    const { row, col } = button;
    const otherRow = row ^ 1; // the other row in the same block: 0 and 1, 2 and 3, 4 and 5
    const otherCol = col ^ 1;
    const tall = free(otherRow, col);
    const wide = free(row, otherCol) && free(otherRow, otherCol);
    return {
      button,
      top: tall ? Math.min(row, otherRow) : row,
      left: wide ? Math.min(col, otherCol) : col,
      height: tall ? 2 : 1,
      width: wide ? 2 : 1,
    };
  });
}
