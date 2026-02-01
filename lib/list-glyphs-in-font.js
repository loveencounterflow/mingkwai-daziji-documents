(async function() {
  'use strict';
  var $, $add_html_page, $convert_runs, $feed_hoard, $find_slugs, $read_font_codepoints, $render_slugs, $split_into_run_literals, $write_output, Async_jetstream, CP, FS, GUY, Hoard, Jetstream, My_typespace, PATH, T, Type, Typespace, _f, alert, blue, bold, debug, demo, echo, escape_html_text, execa, f, first, gold, green, grey, help, info, inspect, last, log, plain, praise, red, reverse, rpr, urge, warn, whisper, white;

  //===========================================================================================================
  GUY = require('guy');

  ({alert, debug, help, info, plain, praise, urge, warn, whisper} = GUY.trm.get_loggers('mingkwai'));

  ({rpr, inspect, echo, white, green, blue, gold, grey, red, bold, reverse, log} = GUY.trm);

  //...........................................................................................................
  ({f} = require('effstring'));

  CP = require('node:child_process');

  PATH = require('node:path');

  FS = require('node:fs');

  ({execa, $} = require('execa'));

  ({Hoard} = require('../../bricabrac-sfmodules/lib/intermission'));

  ({Jetstream, Async_jetstream, $} = (require('../../bricabrac-sfmodules/lib/jetstream.brics')).require_jetstream());

  ({escape_html_text} = (require('../../bricabrac-sfmodules/lib/various-brics')).require_escape_html_text());

  first = Symbol('first');

  last = Symbol('last');

  ({Type, Typespace} = (require('../../bricabrac-sfmodules/lib/unstable-nanotypes-brics')).require_nanotypes_v2());

  //===========================================================================================================
  My_typespace = class My_typespace extends Typespace {
    //.........................................................................................................
    static integer(x) {
      this.assign({x});
      if (Number.isSafeInteger(x)) {
        return true;
      }
      if (Number.isFinite(x)) {
        return this.fail(`${rpr(x)} is a non-integer number`, {
          fraction: x % 1
        });
      }
      return this.fail(`${rpr(x)} is not even a finite number`);
    }

    //.........................................................................................................
    static text(x) {
      this.assign({x});
      if ((typeof x) === 'string') {
        return true;
      }
      return false;
    }

    //.........................................................................................................
    static nonempty_text(x) {
      this.assign({x});
      if (!(this.T.text.isa(x))) {
        return false;
      }
      if (!(x.length > 0)) {
        return this.fail(`${rpr(x)} is a text but empty`);
      }
      return true;
    }

  };

  //...........................................................................................................
  T = new My_typespace();

  _f = function() {
    var jet, watch, watched_1, watched_2, watched_3, watched_4, Ωmkgl___1, Ωmkgl___2;
    first = {'first': 'first'};
    last = {'last': 'last'};
    jet = new Jetstream();
    //.........................................................................................................
    this.eq((Ωmkgl___1 = function() {
      return jet.length;
    }), 0);
    this.eq((Ωmkgl___2 = function() {
      return jet.is_empty;
    }), true);
    //.........................................................................................................
    watched_1 = [];
    watched_2 = [];
    watched_3 = [];
    watched_4 = [];
    return jet.push(watch = function(d) {
      help('Ωmkgl___3', rpr(d));
      return watched_1.push(d);
    });
  };

  // result = CP.spawnSync 'wc', [ '--bytes', '--lines', path, ], { encoding: 'utf-8', }

  //===========================================================================================================
  // demo = ->
  //   #.......................................................................................................
  //   do =>
  //     h = new Hoard()
  //     s = h.create_scatter { data: { a: 1, } }
  //     @eq ( Ωmkgl___4 = -> { s..., } ), { data: { a: 1, }, runs: [], }
  //     @eq ( Ωmkgl___5 = -> s.is_normalized   ), true
  //     #.....................................................................................................
  //     s.add_run { lo: 1, hi: 1, };          @eq ( Ωmkgl___6 = -> s.runs.length     ), 1

  // #-----------------------------------------------------------------------------------------------------------
  // $insert_markers = -> ( d ) ->
  //   debug 'Ωmkgl___7', rpr d
  //   yield first
  //   yield last
  //   ;null

  //-----------------------------------------------------------------------------------------------------------
  $read_font_codepoints = function(path) {
    return async function*(d) {
      var line;
      // return yield d if d is last
      // yield d
      T.text.validate(path);
      yield first;
// yield "21 26 3c-3e 41-5a 61-7a"
      for await (line of (execa({
        lines: true
      }))`fc-query ${['--format', '%{charset}\n', path]}`) {
        // debug 'Ωmkgl___8', line
        yield line;
      }
      yield last;
      return null;
    };
  };

  //-----------------------------------------------------------------------------------------------------------
  $split_into_run_literals = function() {
    return function*(d) {
      var hi, i, len, lo, match, ref, run;
      ref = d.split(/\s+/v);
      for (i = 0, len = ref.length; i < len; i++) {
        run = ref[i];
        if (!(match = run.match(/^(?<lo>[0-9a-f]+)(-(?<hi>[0-9a-f]+))?$/v))) {
          throw new Error(`Ωmkgl___9 no match for run ${rpr(run)}`);
        }
        ({lo, hi} = match.groups);
        yield ({lo, hi});
      }
      return null;
    };
  };

  //-----------------------------------------------------------------------------------------------------------
  $convert_runs = function() {
    return function*(d) {
      var hi, lo;
      lo = parseInt(d.lo, 16);
      if (d.hi == null) {
        // return null unless lo < 0xffff
        return (yield {lo});
      }
      hi = parseInt(d.hi, 16);
      yield ({lo, hi});
      return null;
    };
  };

  //-----------------------------------------------------------------------------------------------------------
  $feed_hoard = function() {
    var feed_hoard, hoard, scatter;
    hoard = new Hoard();
    scatter = hoard.add_scatter();
    feed_hoard = function*(d) {
      if (d === last) {
        yield hoard;
        yield d;
        return;
      }
      scatter.add_run(d);
      return null;
    };
    return ['data,#last', feed_hoard];
  };

  //-----------------------------------------------------------------------------------------------------------
  $find_slugs = function() {
    var find_slugs, first_cid, hoard, last_cid, scatter, step;
    hoard = null;
    scatter = null;
    first_cid = 0x00_0000;
    last_cid = 0x10_ffff;
    step = 16;
    find_slugs = function*(d) {
      var cid, delta, has_hits, i, is_hit, ref, slug;
      hoard = d;
      scatter = hoard.scatters[0];
      while (true) {
        if (first_cid > last_cid) {
          break;
        }
        // debug 'Ωmkgl__10', f"#{first_cid}:>04x; #{first_cid + step}:>04x;"
        slug = {
          lo: first_cid,
          hi: first_cid + step - 1
        };
        has_hits = false;
        for (delta = i = 0, ref = step; (0 <= ref ? i < ref : i > ref); delta = 0 <= ref ? ++i : --i) {
          cid = first_cid + delta;
          // debug 'Ωmkgl__11', f"  #{cid}:>04x;", scatter.contains cid
          is_hit = scatter.contains(cid);
          has_hits || (has_hits = is_hit);
          slug[cid] = is_hit;
        }
        if (has_hits) {
          yield slug;
        }
        first_cid += step;
      }
      return null;
    };
    return find_slugs;
  };

  //-----------------------------------------------------------------------------------------------------------
  $render_slugs = function() {
    return function*(d) {
      var cid, glyph, hi, i, line, lo, ref, ref1;
      ({lo, hi} = d);
      line = [];
      line.push('<mk-slug>');
      line.push('<mk-run>');
      line.push(f`U+${lo}:04x;..U+${hi}:04x;`);
      line.push('</mk-run>');
      for (cid = i = ref = lo, ref1 = hi; (ref <= ref1 ? i <= ref1 : i >= ref1); cid = ref <= ref1 ? ++i : --i) {
        if (d[cid]) {
          glyph = String.fromCodePoint(cid);
          line.push("<mk-glyph class='g'>");
          line.push(escape_html_text(glyph));
          line.push("</mk-glyph>");
        } else {
          line.push("<mk-glyph class='e'>&nbsp;</mk-glyph>");
        }
      }
      line.push('</mk-slug>');
      yield line.join('');
      return null;
    };
  };

  //-----------------------------------------------------------------------------------------------------------
  $add_html_page = function(font_name) {
    var add_html_page;
    add_html_page = function*(d) {
      switch (d) {
        case first:
          yield d;
          yield '<!doctype html>';
          yield `<title>Glyphtable for ${escape_html_text(font_name)}</title>`;
          yield "<link rel='stylesheet' href='./glyphtable.css'>";
          yield "<style>";
          yield "@font-face { font-family: 'glyphtable';";
          yield `  src: url( './${font_name}' );`;
          yield /* TAINT should escape name */"  unicode-range: U+00000-10fff; }";
          yield "  </style>";
          yield `<h1>Glyphtable for ${escape_html_text(font_name)}</h1>`;
          return (yield '<mk-glyph-table>');
        case last:
          yield '</mk-glyph-table>';
          return (yield d);
        default:
          return (yield d);
      }
    };
    return ['data,#first,#last', add_html_page];
  };

  //-----------------------------------------------------------------------------------------------------------
  $write_output = function(target_path) {
    var appendFileSync, closeSync, fd, openSync, writeFileSync, write_output;
    ({openSync, closeSync, writeFileSync, appendFileSync} = require('node:fs'));
    fd = null;
    write_output = function*(d) {
      switch (d) {
        case first:
          FS.writeFileSync(target_path, '', {
            encoding: 'utf-8'
          });
          fd = openSync(target_path, 'a');
          return (yield d);
        case last:
          closeSync(fd);
          return (yield d);
        default:
          if (fd == null) {
            throw new Error("Ωmkgl___9 file not yet open");
          }
          T.text.validate(d);
          d += '\n';
          appendFileSync(fd, d, {
            encoding: 'utf-8'
          });
      }
      return (yield d);
    };
    return ['data,#first,#last', write_output];
  };

  //===========================================================================================================
  demo = function() {
    var font_name, font_names, i, jet, len, path, target_path;
    font_names = ['MingKwai-Regular.C6y68Eyn.woff2'];
// 'MingKwai-Regular.ttf'
    for (i = 0, len = font_names.length; i < len; i++) {
      font_name = font_names[i];
      path = PATH.resolve(PATH.join(__dirname, '..', 'fonts', font_name));
      target_path = PATH.resolve(PATH.join(__dirname, '..', 'fonts', `glyphtable-${PATH.basename(font_name)}.html`));
      jet = new Async_jetstream({
        empty_call: true,
        pick: 'all',
        fallback: null
      });
      // first, last
      // jet.push $insert_markers()
      jet.push($read_font_codepoints(path));
      // jet.push ( d ) -> whisper 'Ωmkgl__16', d
      jet.push($split_into_run_literals());
      jet.push($convert_runs());
      jet.push(...$feed_hoard());
      jet.push($find_slugs());
      jet.push($render_slugs());
      jet.push(...($add_html_page(font_name)));
      jet.push(...($write_output(target_path)));
      // jet.push 'data,cue#last', ( d ) -> debug 'Ωmkgl__17', rpr d; yield d
      //.......................................................................................................
      jet.run();
    }
    //.........................................................................................................
    return null;
  };

  //===========================================================================================================
  if (module === require.main) {
    await (async() => {
      await demo();
      return null;
    })();
  }

}).call(this);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vc3JjL2xpc3QtZ2x5cGhzLWluLWZvbnQuY29mZmVlIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUdBO0VBQUE7QUFBQSxNQUFBLENBQUEsRUFBQSxjQUFBLEVBQUEsYUFBQSxFQUFBLFdBQUEsRUFBQSxXQUFBLEVBQUEscUJBQUEsRUFBQSxhQUFBLEVBQUEsd0JBQUEsRUFBQSxhQUFBLEVBQUEsZUFBQSxFQUFBLEVBQUEsRUFBQSxFQUFBLEVBQUEsR0FBQSxFQUFBLEtBQUEsRUFBQSxTQUFBLEVBQUEsWUFBQSxFQUFBLElBQUEsRUFBQSxDQUFBLEVBQUEsSUFBQSxFQUFBLFNBQUEsRUFBQSxFQUFBLEVBQUEsS0FBQSxFQUFBLElBQUEsRUFBQSxJQUFBLEVBQUEsS0FBQSxFQUFBLElBQUEsRUFBQSxJQUFBLEVBQUEsZ0JBQUEsRUFBQSxLQUFBLEVBQUEsQ0FBQSxFQUFBLEtBQUEsRUFBQSxJQUFBLEVBQUEsS0FBQSxFQUFBLElBQUEsRUFBQSxJQUFBLEVBQUEsSUFBQSxFQUFBLE9BQUEsRUFBQSxJQUFBLEVBQUEsR0FBQSxFQUFBLEtBQUEsRUFBQSxNQUFBLEVBQUEsR0FBQSxFQUFBLE9BQUEsRUFBQSxHQUFBLEVBQUEsSUFBQSxFQUFBLElBQUEsRUFBQSxPQUFBLEVBQUEsS0FBQTs7O0VBR0EsR0FBQSxHQUE0QixPQUFBLENBQVEsS0FBUjs7RUFDNUIsQ0FBQSxDQUFFLEtBQUYsRUFDRSxLQURGLEVBRUUsSUFGRixFQUdFLElBSEYsRUFJRSxLQUpGLEVBS0UsTUFMRixFQU1FLElBTkYsRUFPRSxJQVBGLEVBUUUsT0FSRixDQUFBLEdBUTRCLEdBQUcsQ0FBQyxHQUFHLENBQUMsV0FBUixDQUFvQixVQUFwQixDQVI1Qjs7RUFTQSxDQUFBLENBQUUsR0FBRixFQUNFLE9BREYsRUFFRSxJQUZGLEVBR0UsS0FIRixFQUlFLEtBSkYsRUFLRSxJQUxGLEVBTUUsSUFORixFQU9FLElBUEYsRUFRRSxHQVJGLEVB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UyxDQUFBLEtBQUEsQ0FBQSxDQUFBLEdBQUE7TUFDdEMsTUFBTSxJQUFBLENBQUE7YUFDTDtJQUZxQyxDQUFBLElBQXhDOztBQXpRQSIsInNvdXJjZXNDb250ZW50IjpbIlxuXG5cbid1c2Ugc3RyaWN0J1xuXG4jPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbkdVWSAgICAgICAgICAgICAgICAgICAgICAgPSByZXF1aXJlICdndXknXG57IGFsZXJ0XG4gIGRlYnVnXG4gIGhlbHBcbiAgaW5mb1xuICBwbGFpblxuICBwcmFpc2VcbiAgdXJnZVxuICB3YXJuXG4gIHdoaXNwZXIgfSAgICAgICAgICAgICAgID0gR1VZLnRybS5nZXRfbG9nZ2VycyAnbWluZ2t3YWknXG57IHJwclxuICBpbnNwZWN0XG4gIGVjaG9cbiAgd2hpdGVcbiAgZ3JlZW5cbiAgYmx1ZVxuICBnb2xkXG4gIGdyZXlcbiAgcmVkXG4gIGJvbGRcbiAgcmV2ZXJzZVxuICBsb2cgICAgIH0gICAgICAgICAgICAgICA9IEdVWS50cm1cbiMuLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLlxueyBmLCB9ICAgICAgICAgICAgICAgICAgICA9IHJlcXVpcmUgJ2VmZnN0cmluZydcbkNQICAgICAgICAgICAgICAgICAgICAgICAgPSByZXF1aXJlICdub2RlOmNoaWxkX3Byb2Nlc3MnXG5QQVRIICAgICAgICAgICAgICAgICAgICAgID0gcmVxdWlyZSAnbm9kZTpwYXRoJ1xuRlMgICAgICAgICAgICAgICAgICAgICAgICA9IHJlcXVpcmUgJ25vZGU6ZnMnXG57IGV4ZWNhLFxuICAkLCAgICAgICAgICAgICAgICAgICAgfSA9IHJlcXVpcmUgJ2V4ZWNhJ1xueyBIb2FyZCwgICAgICAgICAgICAgICAgfSA9IHJlcXVpcmUgJy4uLy4uL2JyaWNhYnJhYy1zZm1vZHVsZXMvbGliL2ludGVybWlzc2lvbidcbnsgSmV0c3RyZWFtLFxuICBBc3luY19qZXRzdHJlYW0sXG4gICQsICAgICAgICAgICAgICAgICAgICB9ID0gKCByZXF1aXJlICcuLi8uLi9icmljYWJyYWMtc2Ztb2R1bGVzL2xpYi9qZXRzdHJlYW0uYnJpY3MnICkucmVxdWlyZV9qZXRzdHJlYW0oKVxueyBlc2NhcGVfaHRtbF90ZXh0LCAgICAgfSA9ICggcmVxdWlyZSAnLi4vLi4vYnJpY2FicmFjLXNmbW9kdWxlcy9saWIvdmFyaW91cy1icmljcycgKS5yZXF1aXJlX2VzY2FwZV9odG1sX3RleHQoKVxuZmlyc3QgICAgICAgICAgICAgICAgICAgICA9IFN5bWJvbCAnZmlyc3QnXG5sYXN0ICAgICAgICAgICAgICAgICAgICAgID0gU3ltYm9sICdsYXN0JyBcbnsgVHlwZSxcbiAgVHlwZXNwYWNlLCAgICAgICAgICAgIH0gPSAoIHJlcXVpcmUgJy4uLy4uL2JyaWNhYnJhYy1zZm1vZHVsZXMvbGliL3Vuc3RhYmxlLW5hbm90eXBlcy1icmljcycgKS5yZXF1aXJlX25hbm90eXBlc192MigpXG5cbiM9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuY2xhc3MgTXlfdHlwZXNwYWNlIGV4dGVuZHMgVHlwZXNwYWNlXG4gICMuLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi5cbiAgQGludGVnZXI6ICggeCApIC0+XG4gICAgQGFzc2lnbiB7IHgsIH1cbiAgICByZXR1cm4gdHJ1ZSBpZiBOdW1iZXIuaXNTYWZlSW50ZWdlciB4XG4gICAgcmV0dXJuIEBmYWlsIFwiI3tycHIgeH0gaXMgYSBub24taW50ZWdlciBudW1iZXJcIiwgeyBmcmFjdGlvbjogeCAlIDEsIH0gaWYgTnVtYmVyLmlzRmluaXRlIHhcbiAgICByZXR1cm4gQGZhaWwgXCIje3JwciB4fSBpcyBub3QgZXZlbiBhIGZpbml0ZSBudW1iZXJcIlxuICAjLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uXG4gIEB0ZXh0OiAoIHggKSAtPlxuICAgIEBhc3NpZ24geyB4LCB9XG4gICAgcmV0dXJuIHRydWUgaWYgKCB0eXBlb2YgeCApIGlzICdzdHJpbmcnXG4gICAgO2ZhbHNlXG4gICMuLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi5cbiAgQG5vbmVtcHR5X3RleHQ6ICggeCApIC0+XG4gICAgQGFzc2lnbiB7IHgsIH1cbiAgICByZXR1cm4gZmFsc2UgdW5sZXNzICggQFQudGV4dC5pc2EgeCApXG4gICAgcmV0dXJuIEBmYWlsIFwiI3tycHIgeH0gaXMgYSB0ZXh0IGJ1dCBlbXB0eVwiIHVubGVzcyB4Lmxlbmd0aCA+IDBcbiAgICA7dHJ1ZVxuIy4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uXG5UID0gbmV3IE15X3R5cGVzcGFjZSgpXG5cbl9mID0gLT5cbiAgZmlyc3QgICAgID0geyAnZmlyc3QnLCAgfVxuICBsYXN0ICAgICAgPSB7ICdsYXN0JywgICB9XG4gIGpldCAgICAgICA9IG5ldyBKZXRzdHJlYW0oKVxuICAjLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uXG4gIEBlcSAoIM6pbWtnbF9fXzEgPSAtPiBqZXQubGVuZ3RoICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgKSwgMFxuICBAZXEgKCDOqW1rZ2xfX18yID0gLT4gamV0LmlzX2VtcHR5ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICksIHRydWVcbiAgIy4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLlxuICB3YXRjaGVkXzEgPSBbXVxuICB3YXRjaGVkXzIgPSBbXVxuICB3YXRjaGVkXzMgPSBbXVxuICB3YXRjaGVkXzQgPSBbXVxuICBqZXQucHVzaCB3YXRjaCA9ICggZCAgICAgICAgICAgICAgKSAtPiBoZWxwICfOqW1rZ2xfX18zJywgcnByIGQ7IHdhdGNoZWRfMS5wdXNoIGRcblxuIyByZXN1bHQgPSBDUC5zcGF3blN5bmMgJ3djJywgWyAnLS1ieXRlcycsICctLWxpbmVzJywgcGF0aCwgXSwgeyBlbmNvZGluZzogJ3V0Zi04JywgfVxuXG4jPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiMgZGVtbyA9IC0+XG4jICAgIy4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi5cbiMgICBkbyA9PlxuIyAgICAgaCA9IG5ldyBIb2FyZCgpXG4jICAgICBzID0gaC5jcmVhdGVfc2NhdHRlciB7IGRhdGE6IHsgYTogMSwgfSB9XG4jICAgICBAZXEgKCDOqW1rZ2xfX180ID0gLT4geyBzLi4uLCB9ICksIHsgZGF0YTogeyBhOiAxLCB9LCBydW5zOiBbXSwgfVxuIyAgICAgQGVxICggzqlta2dsX19fNSA9IC0+IHMuaXNfbm9ybWFsaXplZCAgICksIHRydWVcbiMgICAgICMuLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLlxuIyAgICAgcy5hZGRfcnVuIHsgbG86IDEsIGhpOiAxLCB9OyAgICAgICAgICBAZXEgKCDOqW1rZ2xfX182ID0gLT4gcy5ydW5zLmxlbmd0aCAgICAgKSwgMVxuXG4jICMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuIyAkaW5zZXJ0X21hcmtlcnMgPSAtPiAoIGQgKSAtPlxuIyAgIGRlYnVnICfOqW1rZ2xfX183JywgcnByIGRcbiMgICB5aWVsZCBmaXJzdFxuIyAgIHlpZWxkIGxhc3RcbiMgICA7bnVsbFxuXG4jLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiRyZWFkX2ZvbnRfY29kZXBvaW50cyA9ICggcGF0aCApIC0+ICggZCApIC0+XG4gICMgcmV0dXJuIHlpZWxkIGQgaWYgZCBpcyBsYXN0XG4gICMgeWllbGQgZFxuICBULnRleHQudmFsaWRhdGUgcGF0aFxuICB5aWVsZCBmaXJzdFxuICAjIHlpZWxkIFwiMjEgMjYgM2MtM2UgNDEtNWEgNjEtN2FcIlxuICBmb3IgYXdhaXQgbGluZSBmcm9tICggZXhlY2EgeyBsaW5lczogdHJ1ZSwgfSApXCJmYy1xdWVyeSAje1sgJy0tZm9ybWF0JywgJyV7Y2hhcnNldH1cXG4nLCBwYXRoLCBdfVwiXG4gICAgIyBkZWJ1ZyAnzqlta2dsX19fOCcsIGxpbmVcbiAgICB5aWVsZCBsaW5lXG4gIHlpZWxkIGxhc3RcbiAgO251bGxcblxuIy0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4kc3BsaXRfaW50b19ydW5fbGl0ZXJhbHMgPSAtPiAoIGQgKSAtPlxuICBmb3IgcnVuIGluIGQuc3BsaXQgL1xccysvdlxuICAgIHVubGVzcyAoIG1hdGNoID0gcnVuLm1hdGNoIC8vL14gKD88bG8+IFswLTlhLWZdKyApICggLSAoPzxoaT4gWzAtOWEtZl0rICkgKT8gJC8vL3YgKVxuICAgICAgdGhyb3cgbmV3IEVycm9yIFwizqlta2dsX19fOSBubyBtYXRjaCBmb3IgcnVuICN7cnByIHJ1bn1cIlxuICAgIHsgbG8sIGhpLCB9ID0gbWF0Y2guZ3JvdXBzXG4gICAgeWllbGQgeyBsbywgaGksIH1cbiAgO251bGxcblxuIy0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4kY29udmVydF9ydW5zID0gLT4gKCBkICkgLT5cbiAgbG8gID0gcGFyc2VJbnQgZC5sbywgMTZcbiAgIyByZXR1cm4gbnVsbCB1bmxlc3MgbG8gPCAweGZmZmZcbiAgcmV0dXJuIHlpZWxkIHsgbG8sIH0gdW5sZXNzIGQuaGk/XG4gIGhpICA9IHBhcnNlSW50IGQuaGksIDE2XG4gIHlpZWxkIHsgbG8sIGhpLCB9XG4gIDtudWxsXG5cbiMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuJGZlZWRfaG9hcmQgPSAtPlxuICBob2FyZCAgID0gbmV3IEhvYXJkKClcbiAgc2NhdHRlciA9IGhvYXJkLmFkZF9zY2F0dGVyKClcbiAgZmVlZF9ob2FyZCA9ICggZCApIC0+XG4gICAgaWYgZCBpcyBsYXN0XG4gICAgICB5aWVsZCBob2FyZFxuICAgICAgeWllbGQgZFxuICAgICAgcmV0dXJuXG4gICAgc2NhdHRlci5hZGRfcnVuIGRcbiAgICA7bnVsbFxuICByZXR1cm4gWyAnZGF0YSwjbGFzdCcsIGZlZWRfaG9hcmQsIF1cblxuIy0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4kZmluZF9zbHVncyA9IC0+XG4gIGhvYXJkICAgICA9IG51bGxcbiAgc2NhdHRlciAgID0gbnVsbFxuICBmaXJzdF9jaWQgPSAweDAwXzAwMDBcbiAgbGFzdF9jaWQgID0gMHgxMF9mZmZmXG4gIHN0ZXAgICAgICA9IDE2XG4gIGZpbmRfc2x1Z3MgPSAoIGQgKSAtPlxuICAgIGhvYXJkICAgPSBkXG4gICAgc2NhdHRlciA9IGhvYXJkLnNjYXR0ZXJzWyAwIF1cbiAgICBsb29wXG4gICAgICBicmVhayBpZiBmaXJzdF9jaWQgPiBsYXN0X2NpZFxuICAgICAgIyBkZWJ1ZyAnzqlta2dsX18xMCcsIGZcIiN7Zmlyc3RfY2lkfTo+MDR4OyAje2ZpcnN0X2NpZCArIHN0ZXB9Oj4wNHg7XCJcbiAgICAgIHNsdWcgICAgICA9IHsgbG86IGZpcnN0X2NpZCwgaGk6IGZpcnN0X2NpZCArIHN0ZXAgLSAxLCB9XG4gICAgICBoYXNfaGl0cyAgPSBmYWxzZVxuICAgICAgZm9yIGRlbHRhIGluIFsgMCAuLi4gc3RlcCBdXG4gICAgICAgIGNpZCA9IGZpcnN0X2NpZCArIGRlbHRhXG4gICAgICAgICMgZGVidWcgJ86pbWtnbF9fMTEnLCBmXCIgICN7Y2lkfTo+MDR4O1wiLCBzY2F0dGVyLmNvbnRhaW5zIGNpZFxuICAgICAgICBpc19oaXQgICAgICA9IHNjYXR0ZXIuY29udGFpbnMgY2lkXG4gICAgICAgIGhhc19oaXRzICBvcj0gaXNfaGl0XG4gICAgICAgIHNsdWdbIGNpZCBdID0gaXNfaGl0XG4gICAgICB5aWVsZCBzbHVnIGlmIGhhc19oaXRzXG4gICAgICBmaXJzdF9jaWQgKz0gc3RlcFxuICAgIDtudWxsXG4gIHJldHVybiBmaW5kX3NsdWdzXG5cbiMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuJHJlbmRlcl9zbHVncyA9IC0+ICggZCApIC0+XG4gIHsgbG8sIGhpLCB9ID0gZFxuICBsaW5lICAgICAgICA9IFtdXG4gIGxpbmUucHVzaCAnPG1rLXNsdWc+J1xuICBsaW5lLnB1c2ggJzxtay1ydW4+J1xuICBsaW5lLnB1c2ggZlwiVSsje2xvfTowNHg7Li5VKyN7aGl9OjA0eDtcIlxuICBsaW5lLnB1c2ggJzwvbWstcnVuPidcbiAgZm9yIGNpZCBpbiBbIGxvIC4uIGhpIF1cbiAgICBpZiBkWyBjaWQgXVxuICAgICAgZ2x5cGggPSBTdHJpbmcuZnJvbUNvZGVQb2ludCBjaWRcbiAgICAgIGxpbmUucHVzaCBcIjxtay1nbHlwaCBjbGFzcz0nZyc+XCJcbiAgICAgIGxpbmUucHVzaCBlc2NhcGVfaHRtbF90ZXh0IGdseXBoXG4gICAgICBsaW5lLnB1c2ggXCI8L21rLWdseXBoPlwiXG4gICAgZWxzZVxuICAgICAgbGluZS5wdXNoIFwiPG1rLWdseXBoIGNsYXNzPSdlJz4mbmJzcDs8L21rLWdseXBoPlwiXG4gIGxpbmUucHVzaCAnPC9tay1zbHVnPidcbiAgeWllbGQgbGluZS5qb2luICcnXG4gIDtudWxsXG5cbiMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuJGFkZF9odG1sX3BhZ2UgPSAoIGZvbnRfbmFtZSApIC0+XG4gIGFkZF9odG1sX3BhZ2UgPSAoIGQgKSAtPlxuICAgIHN3aXRjaCBkXG4gICAgICB3aGVuIGZpcnN0XG4gICAgICAgIHlpZWxkIGRcbiAgICAgICAgeWllbGQgJzwhZG9jdHlwZSBodG1sPidcbiAgICAgICAgeWllbGQgXCI8dGl0bGU+R2x5cGh0YWJsZSBmb3IgI3tlc2NhcGVfaHRtbF90ZXh0IGZvbnRfbmFtZX08L3RpdGxlPlwiXG4gICAgICAgIHlpZWxkIFwiPGxpbmsgcmVsPSdzdHlsZXNoZWV0JyBocmVmPScuL2dseXBodGFibGUuY3NzJz5cIlxuICAgICAgICB5aWVsZCBcIjxzdHlsZT5cIlxuICAgICAgICB5aWVsZCBcIkBmb250LWZhY2UgeyBmb250LWZhbWlseTogJ2dseXBodGFibGUnO1wiXG4gICAgICAgIHlpZWxkIFwiICBzcmM6IHVybCggJy4vI3tmb250X25hbWV9JyApO1wiICMjIyBUQUlOVCBzaG91bGQgZXNjYXBlIG5hbWUgIyMjXG4gICAgICAgIHlpZWxkIFwiICB1bmljb2RlLXJhbmdlOiBVKzAwMDAwLTEwZmZmOyB9XCJcbiAgICAgICAgeWllbGQgXCIgIDwvc3R5bGU+XCJcbiAgICAgICAgeWllbGQgXCI8aDE+R2x5cGh0YWJsZSBmb3IgI3tlc2NhcGVfaHRtbF90ZXh0IGZvbnRfbmFtZX08L2gxPlwiXG4gICAgICAgIHlpZWxkICc8bWstZ2x5cGgtdGFibGU+J1xuICAgICAgd2hlbiBsYXN0XG4gICAgICAgIHlpZWxkICc8L21rLWdseXBoLXRhYmxlPidcbiAgICAgICAgeWllbGQgZFxuICAgICAgZWxzZVxuICAgICAgICB5aWVsZCBkXG4gIHJldHVybiBbICdkYXRhLCNmaXJzdCwjbGFzdCcsIGFkZF9odG1sX3BhZ2UsIF1cblxuIy0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4kd3JpdGVfb3V0cHV0ID0gKCB0YXJnZXRfcGF0aCApIC0+XG4gIHsgb3BlblN5bmMsXG4gICAgY2xvc2VTeW5jLFxuICAgIHdyaXRlRmlsZVN5bmMsXG4gICAgYXBwZW5kRmlsZVN5bmMsIH0gPSByZXF1aXJlICdub2RlOmZzJ1xuICBmZCA9IG51bGxcbiAgd3JpdGVfb3V0cHV0ID0gKCBkICkgLT5cbiAgICBzd2l0Y2ggZFxuICAgICAgd2hlbiBmaXJzdFxuICAgICAgICBGUy53cml0ZUZpbGVTeW5jIHRhcmdldF9wYXRoLCAnJywgeyBlbmNvZGluZzogJ3V0Zi04JywgfVxuICAgICAgICBmZCA9IG9wZW5TeW5jIHRhcmdldF9wYXRoLCAnYSdcbiAgICAgICAgcmV0dXJuIHlpZWxkIGRcbiAgICAgIHdoZW4gbGFzdFxuICAgICAgICBjbG9zZVN5bmMgZmRcbiAgICAgICAgcmV0dXJuIHlpZWxkIGRcbiAgICAgIGVsc2VcbiAgICAgICAgdGhyb3cgbmV3IEVycm9yIFwizqlta2dsX19fOSBmaWxlIG5vdCB5ZXQgb3BlblwiIHVubGVzcyBmZD9cbiAgICAgICAgVC50ZXh0LnZhbGlkYXRlIGRcbiAgICAgICAgZCArPSAnXFxuJ1xuICAgICAgICBhcHBlbmRGaWxlU3luYyBmZCwgZCwgeyBlbmNvZGluZzogJ3V0Zi04JywgfVxuICAgIHlpZWxkIGRcbiAgcmV0dXJuIFsgJ2RhdGEsI2ZpcnN0LCNsYXN0Jywgd3JpdGVfb3V0cHV0LCBdXG5cblxuIz09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5kZW1vID0gLT5cbiAgZm9udF9uYW1lcyA9IFtcbiAgICAnTWluZ0t3YWktUmVndWxhci5DNnk2OEV5bi53b2ZmMidcbiAgICAjICdNaW5nS3dhaS1SZWd1bGFyLnR0ZidcbiAgICBdXG4gIGZvciBmb250X25hbWUgaW4gZm9udF9uYW1lc1xuICAgIHBhdGggICAgICAgID0gUEFUSC5yZXNvbHZlIFBBVEguam9pbiBfX2Rpcm5hbWUsICcuLicsICdmb250cycsIGZvbnRfbmFtZVxuICAgIHRhcmdldF9wYXRoID0gUEFUSC5yZXNvbHZlIFBBVEguam9pbiBfX2Rpcm5hbWUsICcuLicsICdmb250cycsIFwiZ2x5cGh0YWJsZS0je1BBVEguYmFzZW5hbWUgZm9udF9uYW1lfS5odG1sXCJcbiAgICBqZXQgICAgICAgICA9IG5ldyBBc3luY19qZXRzdHJlYW0geyBlbXB0eV9jYWxsOiB0cnVlLCBwaWNrOiAnYWxsJywgZmFsbGJhY2s6IG51bGwsIH1cbiAgICAjIGZpcnN0LCBsYXN0XG4gICAgIyBqZXQucHVzaCAkaW5zZXJ0X21hcmtlcnMoKVxuICAgIGpldC5wdXNoICRyZWFkX2ZvbnRfY29kZXBvaW50cyBwYXRoXG4gICAgIyBqZXQucHVzaCAoIGQgKSAtPiB3aGlzcGVyICfOqW1rZ2xfXzE2JywgZFxuICAgIGpldC5wdXNoICRzcGxpdF9pbnRvX3J1bl9saXRlcmFscygpXG4gICAgamV0LnB1c2ggJGNvbnZlcnRfcnVucygpXG4gICAgamV0LnB1c2ggJGZlZWRfaG9hcmQoKS4uLlxuICAgIGpldC5wdXNoICRmaW5kX3NsdWdzKClcbiAgICBqZXQucHVzaCAkcmVuZGVyX3NsdWdzKClcbiAgICBqZXQucHVzaCAoICRhZGRfaHRtbF9wYWdlIGZvbnRfbmFtZSApLi4uXG4gICAgamV0LnB1c2ggKCAkd3JpdGVfb3V0cHV0IHRhcmdldF9wYXRoICkuLi5cbiAgIyBqZXQucHVzaCAnZGF0YSxjdWUjbGFzdCcsICggZCApIC0+IGRlYnVnICfOqW1rZ2xfXzE3JywgcnByIGQ7IHlpZWxkIGRcbiAgICAjLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLlxuICAgIGpldC5ydW4oKVxuICAjLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uXG4gIDtudWxsXG5cblxuIz09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5pZiBtb2R1bGUgaXMgcmVxdWlyZS5tYWluIHRoZW4gYXdhaXQgZG8gPT5cbiAgYXdhaXQgZGVtbygpXG4gIDtudWxsXG5cblxuXG4iXX0=
