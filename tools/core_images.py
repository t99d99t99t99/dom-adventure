"""전선 지도와 경계 효과를 브라우저에서 재사용할 SVG 이미지로 저장합니다."""

from pathlib import Path


DIRECTIONS = {"north": (0, -1), "east": (1, 0), "south": (0, 1), "west": (-1, 0)}


def write_core_images(layout, destination):
    cell = layout["cellSize"]
    grid = layout["grid"]
    width = len(grid[0]) * cell
    height = len(grid) * cell
    paths = {"muted": [], "live": []}

    for y, row in enumerate(grid):
        for x, symbol in enumerate(row):
            directions = layout["connections"].get(symbol)
            if not directions:
                continue
            cx, cy = (x + 0.5) * cell, (y + 0.5) * cell
            ends = [(cx + dx * cell / 2, cy + dy * cell / 2)
                    for dx, dy in (DIRECTIONS[direction] for direction in directions)]
            # 각 셀의 중심과 이웃 셀을 만나는 변 중앙을 잇습니다.
            points = [ends[0], (cx, cy), ends[1]] if len(ends) == 2 else [(cx, cy), ends[0]]
            path = "M" + "L".join(f"{px:g},{py:g}" for px, py in points)
            kind = "muted" if symbol in layout["thinSymbols"] else "live"
            paths[kind].append(path)

    def write(name, content, padding=0):
        image_width, image_height = width + 2 * padding, height + 2 * padding
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{image_width:g}" height="{image_height:g}" '
            f'viewBox="{-padding:g} {-padding:g} {image_width:g} {image_height:g}">\n'
            f'{content}\n</svg>\n'
        )
        (destination / name).write_text(svg, encoding="utf-8")

    corridors = " ".join(paths["muted"] + paths["live"])
    clearings = [
        f'      <rect x="{x * cell:g}" y="{y * cell:g}" width="{w * cell:g}" height="{h * cell:g}"/>'
        for x, y, w, h in layout["boxes"].values()
    ]
    x, y, w, h = layout["core"]
    clearings.append(
        f'      <ellipse cx="{(x + w / 2) * cell:g}" cy="{(y + h / 2) * cell:g}" '
        f'rx="{w * cell / 2 + 40:g}" ry="{h * cell / 2 + 40:g}"/>'
    )
    openings = "\n".join(clearings)
    write("core-wall.svg", f'''  <defs>
    <mask id="openings" x="0" y="0" width="{width:g}" height="{height:g}" maskUnits="userSpaceOnUse">
      <rect width="{width:g}" height="{height:g}" fill="white"/>
      <path d="{corridors}" fill="none" stroke="black" stroke-width="{cell * 0.65:g}" stroke-linecap="square"/>
      <g fill="black">
{openings}
      </g>
    </mask>
  </defs>
  <rect width="{width:g}" height="{height:g}" fill="#1b0b2e" fill-opacity=".48" mask="url(#openings)"/>''')

    muted = " ".join(paths["muted"])
    live = " ".join(paths["live"])
    write("core-wires.svg", f'''  <path d="{muted}" fill="none" stroke="#aaa4b3" stroke-width="1" opacity=".55"/>
  <path d="{live}" fill="none" stroke="#a33cff" stroke-width="5.4" opacity=".28"/>
  <path d="{live}" fill="none" stroke="#bd78ff" stroke-width="2.4"/>
  <rect width="{width:g}" height="{height:g}" fill="none" stroke="#9066ad" stroke-width="1.5"/>''')

    # 필터는 물결 이미지에만 적용하고, 페이지에서는 완성된 그림을 이동하고 확대합니다.
    write("core-boundary.svg", f'''  <defs>
    <filter id="flow" x="-40" y="-40" width="{width + 80:g}" height="{height + 80:g}" filterUnits="userSpaceOnUse">
      <feTurbulence type="fractalNoise" baseFrequency=".025" numOctaves="2" seed="7" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="22" xChannelSelector="R" yChannelSelector="G"/>
      <feGaussianBlur stdDeviation="5"/>
    </filter>
  </defs>
  <rect width="{width:g}" height="{height:g}" fill="none" stroke="#a65bf5" stroke-width="16" filter="url(#flow)"/>''', padding=40)


if __name__ == "__main__":
    import json

    assets = Path(__file__).resolve().parents[1] / "assets"
    layout = json.loads((assets / "core-routes.json").read_text(encoding="utf-8"))
    write_core_images(layout, assets)
