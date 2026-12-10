export interface TreemapInput<T> {
  id: string;
  value: number;
  data: T;
}

export interface TreemapRect<T> {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
  sharePct: number;
  data: T;
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface WeightedNode<T> extends TreemapInput<T> {
  area: number;
}

function worstAspectRatio<T>(row: WeightedNode<T>[], shortSide: number): number {
  if (row.length === 0 || shortSide <= 0) return Infinity;
  const totalArea = row.reduce((sum, node) => sum + node.area, 0);
  if (totalArea <= 0) return Infinity;

  let maxArea = 0;
  let minArea = Infinity;
  for (const node of row) {
    if (node.area > maxArea) maxArea = node.area;
    if (node.area < minArea) minArea = node.area;
  }

  const s2 = shortSide * shortSide;
  const sum2 = totalArea * totalArea;
  return Math.max((s2 * maxArea) / sum2, sum2 / (s2 * minArea));
}

function layoutRow<T>(
  row: WeightedNode<T>[],
  box: Box,
  totalValue: number,
  out: TreemapRect<T>[]
): Box {
  const rowArea = row.reduce((sum, node) => sum + node.area, 0);
  if (rowArea <= 0 || box.width <= 0 || box.height <= 0) {
    return box;
  }

  const horizontal = box.width >= box.height;
  if (horizontal) {
    const stripWidth = Math.min(box.width, rowArea / box.height);
    let cursorY = box.y;
    for (let i = 0; i < row.length; i += 1) {
      const node = row[i];
      const remainingHeight = box.y + box.height - cursorY;
      const rectHeight =
        i === row.length - 1
          ? Math.max(0, remainingHeight)
          : Math.min(remainingHeight, stripWidth > 0 ? node.area / stripWidth : 0);

      out.push({
        id: node.id,
        x: box.x,
        y: cursorY,
        width: Math.max(0, stripWidth),
        height: Math.max(0, rectHeight),
        value: node.value,
        sharePct: totalValue > 0 ? (node.value / totalValue) * 100 : 0,
        data: node.data,
      });
      cursorY += rectHeight;
    }
    return {
      x: box.x + stripWidth,
      y: box.y,
      width: Math.max(0, box.width - stripWidth),
      height: box.height,
    };
  }

  const stripHeight = Math.min(box.height, rowArea / box.width);
  let cursorX = box.x;
  for (let i = 0; i < row.length; i += 1) {
    const node = row[i];
    const remainingWidth = box.x + box.width - cursorX;
    const rectWidth =
      i === row.length - 1
        ? Math.max(0, remainingWidth)
        : Math.min(remainingWidth, stripHeight > 0 ? node.area / stripHeight : 0);

    out.push({
      id: node.id,
      x: cursorX,
      y: box.y,
      width: Math.max(0, rectWidth),
      height: Math.max(0, stripHeight),
      value: node.value,
      sharePct: totalValue > 0 ? (node.value / totalValue) * 100 : 0,
      data: node.data,
    });
    cursorX += rectWidth;
  }
  return {
    x: box.x,
    y: box.y + stripHeight,
    width: box.width,
    height: Math.max(0, box.height - stripHeight),
  };
}

/**
 * Pure squarified treemap layout (Bruls, Huizing, van Wijk).
 */
export function computeSquarifiedTreemap<T>(
  inputs: TreemapInput<T>[],
  width: number,
  height: number
): TreemapRect<T>[] {
  if (width <= 0 || height <= 0 || inputs.length === 0) {
    return [];
  }

  const positive = inputs
    .filter((item) => Number.isFinite(item.value) && item.value > 0)
    .sort((a, b) => b.value - a.value);

  if (positive.length === 0) {
    return [];
  }

  const totalValue = positive.reduce((sum, item) => sum + item.value, 0);
  const totalArea = width * height;
  const nodes: WeightedNode<T>[] = positive.map((item) => ({
    ...item,
    area: (item.value / totalValue) * totalArea,
  }));

  const results: TreemapRect<T>[] = [];
  let box: Box = { x: 0, y: 0, width, height };
  let row: WeightedNode<T>[] = [];
  let idx = 0;

  while (idx < nodes.length) {
    const next = nodes[idx];
    const shortSide = Math.min(box.width, box.height);
    if (shortSide <= 0) break;

    if (row.length === 0) {
      row.push(next);
      idx += 1;
      continue;
    }

    const currentWorst = worstAspectRatio(row, shortSide);
    const nextWorst = worstAspectRatio([...row, next], shortSide);
    if (nextWorst <= currentWorst) {
      row.push(next);
      idx += 1;
    } else {
      box = layoutRow(row, box, totalValue, results);
      row = [];
    }
  }

  if (row.length > 0) {
    layoutRow(row, box, totalValue, results);
  }

  return results;
}
