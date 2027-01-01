// Render the standard Retro ornaments without loading a media collection.
const svg = (width, height, body) => 'data:image/svg+xml;base64,' + Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'">'+body+'</svg>'
).toString('base64')

function ornaments(p) {
  const [,ink,primary,second,light,red] = p
  const side = '<path fill="'+primary+'" d="M37 134Q55 55 193 142Q120 129 65 155Q29 167 37 134Z"/>'+
    '<path fill="'+light+'" d="M85 65Q83 10 180 119Q89 93 85 65ZM88 211Q66 174 172 157Q136 189 121 213Q101 236 88 211Z"/>'+
    '<path fill="'+second+'" d="M173 195Q178 240 211 242Q178 244 173 284Q168 244 135 242Q168 240 173 195Z"/>'
  const decor = svg(1080, 520, side+'<g transform="translate(1080) scale(-1 1)">'+side+'</g>')
  const banner = 'M110 76 Q540 -10 970 76 L950 214 Q540 125 130 214 Z'
  const ribbon = svg(1080, 340,
    '<path fill="'+red+'" stroke="'+ink+'" stroke-width="9" d="M125 86L20 58L70 133L26 202L147 181H933L1054 202L1010 133L1060 58L955 86Z"/>'+
    '<path d="'+banner+'" fill="'+red+'" stroke="'+ink+'" stroke-width="24"/>'+
    '<path d="'+banner+'" fill="'+red+'" stroke="'+primary+'" stroke-width="8"/>'+
    '<circle cx="206" cy="127" r="37" fill="'+second+'" stroke="'+ink+'" stroke-width="9"/>'+
    '<circle cx="197" cy="115" r="10" fill="'+light+'"/>')
  return {decor,ribbon}
}

function paper() {
  let seed = 245
  const dots = Array.from({length: 460}, () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return 'M'+(seed & 127)+' '+((seed >>> 12) & 127)+'h1'
  })
  return svg(1080,1440,'<pattern id="g" width="128" height="128" patternUnits="userSpaceOnUse"><path d="'+dots.join('')+'" stroke="#252525"/></pattern><rect width="100%" height="100%" fill="url(#g)"/>')
}
module.exports = {ornaments,paper}
