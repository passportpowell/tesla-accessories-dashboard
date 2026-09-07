export type XY = [number, number];
export function projectiveTransform(source: XY[], target: XY[]) {
  const a: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = source[i],
      [u, v] = target[i];
    a.push(
      [x, y, 1, 0, 0, 0, -u * x, -u * y, u],
      [0, 0, 0, x, y, 1, -v * x, -v * y, v],
    );
  }
  for (let col = 0; col < 8; col++) {
    let pivot = col;
    for (let r = col + 1; r < 8; r++)
      if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
    [a[col], a[pivot]] = [a[pivot], a[col]];
    const divisor = a[col][col];
    if (Math.abs(divisor) < 1e-10) throw Error('Invalid fitting coordinates');
    for (let c = col; c < 9; c++) a[col][c] /= divisor;
    for (let r = 0; r < 8; r++)
      if (r !== col) {
        const factor = a[r][col];
        for (let c = col; c < 9; c++) a[r][c] -= factor * a[col][c];
      }
  }
  const [h0, h1, h2, h3, h4, h5, h6, h7] = a.map((r) => r[8]);
  return `matrix3d(${[h0, h3, 0, h6, h1, h4, 0, h7, 0, 0, 1, 0, h2, h5, 0, 1].join(',')})`;
}
