// Game objects share a 24-unit pixel grid with two levels of enamel and a metal edge.
const icons = {
  pack: <>
    <path fill="#100d29" d="M4 1H20V23H4Z"/>
    <path fill="#ffd473" d="M5 2H19V22H5Z"/>
    <path fill="#fff5bb" d="M5 2H18V3H5ZM5 20H16V21H5Z"/>
    <path fill="#433893" d="M5 5H19V19H5Z"/>
    <path fill="#8271f4" d="M6 6H16V7H11V8H9V9H8V12H7V17H6Z"/>
    <path fill="#6b52ce" d="M17 12H18V18H8V17H13V16H15V15H17Z"/>
    <path fill="#fff4a3" d="M11 7H13V10H15V11H17V13H14V14H13V17H11V14H10V13H7V11H9V10H11Z"/>
    <path fill="#fff" d="M11 11H13V13H11Z"/>
  </>,
  bag: <>
    <path fill="#161029" d="M8 1H16V4H19V7H21V12H23V21H20V23H4V21H1V12H3V7H5V4H8Z"/>
    <path fill="#ffcd83" d="M9 2H15V6H13V4H11V6H9ZM4 7H20V19H4Z"/>
    <path fill="#d04c39" d="M6 5H18V7H20V21H18V22H6V21H4V7H6ZM2 14H4V20H2ZM20 14H22V20H20Z"/>
    <path fill="#ff8e57" d="M6 6H18V7H19V11H17V12H7V11H5V7H6Z"/>
    <path fill="#ffe0a1" d="M7 6H15V7H7ZM5 8H7V10H5Z"/>
    <path fill="#682849" d="M6 14H18V21H6ZM5 11H7V12H17V11H19V13H5Z"/>
    <path fill="#fa9958" d="M7 15H17V20H7Z"/>
    <path fill="#ffe681" d="M7 15H17V16H7ZM10 10H14V14H10Z"/>
    <path fill="#a33735" d="M11 11H13V13H11Z"/>
  </>,
  book: <>
    <path fill="#161126" d="M4 1H21V23H4V22H2V3H4Z"/>
    <path fill="#6387d8" d="M5 2H20V18H4V3H5Z"/>
    <path fill="#363d8d" d="M7 3H19V18H7Z"/>
    <path fill="#ffcd72" d="M5 2H20V3H5ZM4 5H6V7H4ZM4 13H6V15H4ZM8 4H11V5H9V7H8ZM16 4H19V7H18V5H16ZM9 10H11V8H13V9H14V8H16V10H18V12H16V14H15V15H12V14H11V12H9Z"/>
    <path fill="#fff2ae" d="M5 19H19V21H5ZM10 10H12V11H10Z"/>
    <path fill="#ef506b" d="M14 18H17V24H16V23H15V24H14Z"/>
  </>,
  shop: <>
    <path fill="#140f2c" d="M4 2H20V4H21V6H22V8H23V13H21V22H3V13H1V8H2V6H3V4H4Z"/>
    <path fill="#ffd274" d="M4 11H20V21H4Z"/>
    <path fill="#613747" d="M6 12H18V19H6Z"/>
    <path fill="#904947" d="M13 14H17V21H13Z"/>
    <path fill="#ffed9b" d="M7 14H11V17H7ZM14 17H15V18H14Z"/>
    <path fill="#53bfce" d="M5 3H19V5H20V7H21V9H22V12H18V11H17V12H13V11H11V12H7V11H6V12H2V9H3V7H4V5H5Z"/>
    <path fill="#fff5be" d="M8 3H11V11H7V7H8ZM13 3H16V7H17V11H13Z"/>
    <path fill="#38859e" d="M2 10H6V12H2ZM11 10H13V12H11ZM18 10H22V12H18Z"/>
  </>,
  star: <>
    <path fill="#b1530b" d="M11 1H13V4H15V7H22V11H20V13H18V17H20V22H16V20H13V19H11V20H8V22H4V17H6V13H4V11H2V7H9V4H11Z"/>
    <path fill="#ffca42" d="M11 1H13V4H15V7H22V9H20V11H18V13H17V16H18V20H16V19H14V18H10V19H8V20H6V16H7V13H6V11H4V9H2V7H9V4H11Z"/>
    <path fill="#fff9b3" d="M11 1H13V9H11V11H9V14H7V11H5V9H2V7H9V4H11Z"/>
  </>,
}

export function PixelIcon({ name }: { name: keyof typeof icons }) {
  return <svg className="pixel-icon" aria-hidden="true" shapeRendering="crispEdges" viewBox="0 0 24 24">{icons[name]}</svg>
}
