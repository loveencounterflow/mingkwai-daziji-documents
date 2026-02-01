


'use strict'

#===========================================================================================================
GUY                       = require 'guy'
{ alert
  debug
  help
  info
  plain
  praise
  urge
  warn
  whisper }               = GUY.trm.get_loggers 'mingkwai'
{ rpr
  inspect
  echo
  white
  green
  blue
  gold
  grey
  red
  bold
  reverse
  log     }               = GUY.trm
#...........................................................................................................
{ f, }                    = require 'effstring'
CP                        = require 'node:child_process'
PATH                      = require 'node:path'
FS                        = require 'node:fs'
{ execa,
  $,                    } = require 'execa'
{ Hoard,                } = require '../../bricabrac-sfmodules/lib/intermission'
{ Jetstream,
  Async_jetstream,
  $,                    } = ( require '../../bricabrac-sfmodules/lib/jetstream.brics' ).require_jetstream()
{ escape_html_text,     } = ( require '../../bricabrac-sfmodules/lib/various-brics' ).require_escape_html_text()
first                     = Symbol 'first'
last                      = Symbol 'last' 
{ Type,
  Typespace,            } = ( require '../../bricabrac-sfmodules/lib/unstable-nanotypes-brics' ).require_nanotypes_v2()

#===========================================================================================================
class My_typespace extends Typespace
  #.........................................................................................................
  @integer: ( x ) ->
    @assign { x, }
    return true if Number.isSafeInteger x
    return @fail "#{rpr x} is a non-integer number", { fraction: x % 1, } if Number.isFinite x
    return @fail "#{rpr x} is not even a finite number"
  #.........................................................................................................
  @text: ( x ) ->
    @assign { x, }
    return true if ( typeof x ) is 'string'
    ;false
  #.........................................................................................................
  @nonempty_text: ( x ) ->
    @assign { x, }
    return false unless ( @T.text.isa x )
    return @fail "#{rpr x} is a text but empty" unless x.length > 0
    ;true
#...........................................................................................................
T = new My_typespace()

_f = ->
  first     = { 'first',  }
  last      = { 'last',   }
  jet       = new Jetstream()
  #.........................................................................................................
  @eq ( Ωmkgl___1 = -> jet.length                                       ), 0
  @eq ( Ωmkgl___2 = -> jet.is_empty                                     ), true
  #.........................................................................................................
  watched_1 = []
  watched_2 = []
  watched_3 = []
  watched_4 = []
  jet.push watch = ( d              ) -> help 'Ωmkgl___3', rpr d; watched_1.push d

# result = CP.spawnSync 'wc', [ '--bytes', '--lines', path, ], { encoding: 'utf-8', }

#===========================================================================================================
# demo = ->
#   #.......................................................................................................
#   do =>
#     h = new Hoard()
#     s = h.create_scatter { data: { a: 1, } }
#     @eq ( Ωmkgl___4 = -> { s..., } ), { data: { a: 1, }, runs: [], }
#     @eq ( Ωmkgl___5 = -> s.is_normalized   ), true
#     #.....................................................................................................
#     s.add_run { lo: 1, hi: 1, };          @eq ( Ωmkgl___6 = -> s.runs.length     ), 1

# #-----------------------------------------------------------------------------------------------------------
# $insert_markers = -> ( d ) ->
#   debug 'Ωmkgl___7', rpr d
#   yield first
#   yield last
#   ;null

#-----------------------------------------------------------------------------------------------------------
$read_font_codepoints = ( path ) -> ( d ) ->
  # return yield d if d is last
  # yield d
  T.text.validate path
  yield first
  # yield "21 26 3c-3e 41-5a 61-7a"
  for await line from ( execa { lines: true, } )"fc-query #{[ '--format', '%{charset}\n', path, ]}"
    # debug 'Ωmkgl___8', line
    yield line
  yield last
  ;null

#-----------------------------------------------------------------------------------------------------------
$split_into_run_literals = -> ( d ) ->
  for run in d.split /\s+/v
    unless ( match = run.match ///^ (?<lo> [0-9a-f]+ ) ( - (?<hi> [0-9a-f]+ ) )? $///v )
      throw new Error "Ωmkgl___9 no match for run #{rpr run}"
    { lo, hi, } = match.groups
    yield { lo, hi, }
  ;null

#-----------------------------------------------------------------------------------------------------------
$convert_runs = -> ( d ) ->
  lo  = parseInt d.lo, 16
  # return null unless lo < 0xffff
  return yield { lo, } unless d.hi?
  hi  = parseInt d.hi, 16
  yield { lo, hi, }
  ;null

#-----------------------------------------------------------------------------------------------------------
$feed_hoard = ->
  hoard   = new Hoard()
  scatter = hoard.add_scatter()
  feed_hoard = ( d ) ->
    if d is last
      yield hoard
      yield d
      return
    scatter.add_run d
    ;null
  return [ 'data,#last', feed_hoard, ]

#-----------------------------------------------------------------------------------------------------------
$find_slugs = ->
  hoard     = null
  scatter   = null
  first_cid = 0x00_0000
  last_cid  = 0x10_ffff
  step      = 16
  find_slugs = ( d ) ->
    hoard   = d
    scatter = hoard.scatters[ 0 ]
    loop
      break if first_cid > last_cid
      # debug 'Ωmkgl__10', f"#{first_cid}:>04x; #{first_cid + step}:>04x;"
      slug      = { lo: first_cid, hi: first_cid + step - 1, }
      has_hits  = false
      for delta in [ 0 ... step ]
        cid = first_cid + delta
        # debug 'Ωmkgl__11', f"  #{cid}:>04x;", scatter.contains cid
        is_hit      = scatter.contains cid
        has_hits  or= is_hit
        slug[ cid ] = is_hit
      yield slug if has_hits
      first_cid += step
    ;null
  return find_slugs

#-----------------------------------------------------------------------------------------------------------
$render_slugs = -> ( d ) ->
  { lo, hi, } = d
  line        = []
  line.push '<mk-slug>'
  line.push '<mk-run>'
  line.push f"U+#{lo}:04x;..U+#{hi}:04x;"
  line.push '</mk-run>'
  for cid in [ lo .. hi ]
    if d[ cid ]
      glyph = String.fromCodePoint cid
      line.push "<mk-glyph class='g'>"
      line.push escape_html_text glyph
      line.push "</mk-glyph>"
    else
      line.push "<mk-glyph class='e'>&nbsp;</mk-glyph>"
  line.push '</mk-slug>'
  yield line.join ''
  ;null

#-----------------------------------------------------------------------------------------------------------
$add_html_page = ( font_name ) ->
  add_html_page = ( d ) ->
    switch d
      when first
        yield d
        yield '<!doctype html>'
        yield "<title>Glyphtable for #{escape_html_text font_name}</title>"
        yield "<link rel='stylesheet' href='./glyphtable.css'>"
        yield "<style>"
        yield "@font-face { font-family: 'glyphtable';"
        yield "  src: url( './#{font_name}' );" ### TAINT should escape name ###
        yield "  unicode-range: U+00000-10fff; }"
        yield "  </style>"
        yield "<h1>Glyphtable for #{escape_html_text font_name}</h1>"
        yield '<mk-glyph-table>'
      when last
        yield '</mk-glyph-table>'
        yield d
      else
        yield d
  return [ 'data,#first,#last', add_html_page, ]

#-----------------------------------------------------------------------------------------------------------
$write_output = ( target_path ) ->
  { openSync,
    closeSync,
    writeFileSync,
    appendFileSync, } = require 'node:fs'
  fd = null
  write_output = ( d ) ->
    switch d
      when first
        FS.writeFileSync target_path, '', { encoding: 'utf-8', }
        fd = openSync target_path, 'a'
        return yield d
      when last
        closeSync fd
        return yield d
      else
        throw new Error "Ωmkgl___9 file not yet open" unless fd?
        T.text.validate d
        d += '\n'
        appendFileSync fd, d, { encoding: 'utf-8', }
    yield d
  return [ 'data,#first,#last', write_output, ]


#===========================================================================================================
demo = ->
  font_names = [
    'MingKwai-Regular.C6y68Eyn.woff2'
    # 'MingKwai-Regular.ttf'
    ]
  for font_name in font_names
    path        = PATH.resolve PATH.join __dirname, '..', 'fonts', font_name
    target_path = PATH.resolve PATH.join __dirname, '..', 'fonts', "glyphtable-#{PATH.basename font_name}.html"
    jet         = new Async_jetstream { empty_call: true, pick: 'all', fallback: null, }
    # first, last
    # jet.push $insert_markers()
    jet.push $read_font_codepoints path
    # jet.push ( d ) -> whisper 'Ωmkgl__16', d
    jet.push $split_into_run_literals()
    jet.push $convert_runs()
    jet.push $feed_hoard()...
    jet.push $find_slugs()
    jet.push $render_slugs()
    jet.push ( $add_html_page font_name )...
    jet.push ( $write_output target_path )...
  # jet.push 'data,cue#last', ( d ) -> debug 'Ωmkgl__17', rpr d; yield d
    #.......................................................................................................
    jet.run()
  #.........................................................................................................
  ;null


#===========================================================================================================
if module is require.main then await do =>
  await demo()
  ;null



