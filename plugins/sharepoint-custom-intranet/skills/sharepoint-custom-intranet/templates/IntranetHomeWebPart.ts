import { Version } from '@microsoft/sp-core-library';
import {
  type IPropertyPaneConfiguration,
  PropertyPaneTextField
} from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { SPHttpClient } from '@microsoft/sp-http';
import { escape } from '@microsoft/sp-lodash-subset';

import styles from './IntranetHomeWebPart.module.scss';
import * as strings from 'IntranetHomeWebPartStrings';
import {
  type INewsItem, type IDocItem, type IEvent, type IPerson,
  DAYS, DAYS_SHORT, MONTHS, NAV, QUICK_LINKS, LUNCH,
  SAMPLE_NEWS, SAMPLE_DOCS, EVENTS, PEOPLE, HR_FAQ, IT_STATUS, POLL
} from './content';

export interface IIntranetHomeWebPartProps {
  companyName: string;
  tagline: string;
}

const DEPT_COLORS: { [dept: string]: string } = {
  'Stjórnun': '#0e3a4f', 'Fjármál': '#b0603a', 'Mannauður': '#7c5cc4',
  'Tækni': '#1f8a8a', 'Sala': '#c2477a', 'Þjónusta': '#4f8a3f'
};

/**
 * A single-page intranet: one web part, hash routes for subpages.
 *   #/            home          #/frettir/3   one article
 *   #/frettir     all news      #/skjol       document browser
 *   #/vidburdir   calendar      #/vidburdir/2027-01  a given month
 *   #/folk        staff list    #/mannaudur   HR        #/tolvuadstod  IT help
 */
export default class IntranetHomeWebPart extends BaseClientSideWebPart<IIntranetHomeWebPartProps> {
  private _news: INewsItem[] = [];
  private _docs: IDocItem[] = [];
  private _lastRoute: string | undefined;
  private readonly _onHash = (): void => this.render();

  protected async onInit(): Promise<void> {
    await super.onInit();
    const [news, docs] = await Promise.all([this._loadNews(), this._loadDocs()]);
    this._news = news.length ? news : SAMPLE_NEWS;
    this._docs = docs.length ? docs : SAMPLE_DOCS;
    window.addEventListener('hashchange', this._onHash);
  }

  protected onDispose(): void {
    window.removeEventListener('hashchange', this._onHash);
    super.onDispose();
  }

  // ---------- shell ----------

  public render(): void {
    const route = window.location.hash.replace(/^#\/?/, '').split('/');
    const section = route[0] || '';
    const company = escape(this.properties.companyName || 'Dæmafélagið');

    let view: string;
    switch (section) {
      case '': view = this._home(company); break;
      case 'frettir': view = route[1] ? this._article(parseInt(route[1], 10)) : this._newsPage(); break;
      case 'skjol': view = this._docsPage(); break;
      case 'vidburdir': view = this._calendarPage(route[1]); break;
      case 'folk': view = this._peoplePage(); break;
      case 'mannaudur': view = this._hrPage(); break;
      case 'tolvuadstod': view = this._itPage(); break;
      default: view = this._notFound();
    }

    this.domElement.innerHTML = `
    <div class="${styles.app}">
      <header class="${styles.topbar}">
        <a class="${styles.brand}" href="#/">
          <span class="${styles.logo}">${company.charAt(0)}</span>
          <span class="${styles.brandName}">${company}</span>
          <span class="${styles.brandSub}">Innri vefur</span>
        </a>
        <nav class="${styles.nav}">
          ${NAV.map(n => `<a href="#/${n.route}" class="${n.route === section ? styles.navActive : ''}">${escape(n.label)}</a>`).join('')}
        </nav>
      </header>
      ${view}
      <footer class="${styles.footer}">
        ${company} ehf. · Sýnidæmi af sérsmíðuðum innri vef í SharePoint
      </footer>
    </div>`;

    this._bind();
    const key = route.join('/');
    if (this._lastRoute !== undefined && this._lastRoute !== key) {
      this.domElement.scrollIntoView({ block: 'start' });
    }
    this._lastRoute = key;
  }

  private _pageHead(title: string, crumb: string, intro?: string): string {
    return `
      <section class="${styles.pageHead}">
        <div class="${styles.inner}">
          <p class="${styles.crumbs}"><a href="#/">Heim</a> / ${crumb}</p>
          <h1>${title}</h1>
          ${intro ? `<p class="${styles.pageIntro}">${intro}</p>` : ''}
        </div>
      </section>`;
  }

  // ---------- home ----------

  private _home(company: string): string {
    const user = this.context.pageContext.user.displayName || '';
    const firstName = escape(user.split(' ')[0]);
    const now = new Date();
    const day = DAYS[now.getDay()];
    const today = `${day.charAt(0).toUpperCase()}${day.substring(1)} ${now.getDate()}. ${MONTHS[now.getMonth()]}`;
    const greeting = now.getHours() < 18 ? 'Góðan daginn' : 'Gott kvöld';
    const tagline = escape(this.properties.tagline || 'Allt sem starfsfólk þarf, á einum stað.');

    return `
      <section class="${styles.hero}">
        <div class="${styles.inner}">
          <p class="${styles.heroDate}">${escape(today)}</p>
          <h1 class="${styles.heroTitle}">${greeting}${firstName ? ', ' + firstName : ''}.</h1>
          <p class="${styles.heroText}">${tagline}</p>
          <div class="${styles.lunch}"><span>Í mötuneytinu í dag</span>${escape(LUNCH)}</div>
        </div>
      </section>

      <section class="${styles.quick}" aria-label="Flýtileiðir">
        ${QUICK_LINKS.map(q => {
          const internal = q.url.indexOf('#/') === 0;
          return `<a class="${styles.quickItem}" href="${escape(q.url)}" ${internal ? '' : 'target="_blank" rel="noopener"'}>
            <span class="${styles.quickIcon}">${q.icon}</span><span>${escape(q.label)}</span></a>`;
        }).join('')}
      </section>

      <div class="${styles.grid}">
        <main class="${styles.main}">
          <section class="${styles.panel}">
            ${this._panelHead('Fréttir', '#/frettir', 'Allar fréttir', this._news)}
            <div class="${styles.newsList}">${this._news.slice(0, 3).map((n, i) => this._newsCard(n, i, i === 0)).join('')}</div>
          </section>
          <section class="${styles.panel}">
            ${this._panelHead('Nýjustu skjöl', '#/skjol', 'Öll skjöl', this._docs)}
            <ul class="${styles.docs}">${this._docs.slice(0, 4).map(d => this._docRow(d)).join('')}</ul>
          </section>
        </main>

        <aside class="${styles.aside}">
          <section class="${styles.panel}">
            ${this._panelHead('Á döfinni', '#/vidburdir', 'Dagatal')}
            <ul class="${styles.events}">${this._upcoming(3).map(e => this._eventRow(e)).join('')}</ul>
          </section>
          <section class="${styles.panel}">
            ${this._panelHead('Bjóðum velkomin', '#/folk', 'Starfsmannaskrá')}
            <ul class="${styles.people}">
              ${PEOPLE.filter(p => p.isNew).map(p => `
                <li>${this._avatar(p)}<span><strong>${escape(p.name)}</strong><em>${escape(p.role)} · ${escape(p.office)}</em></span></li>`).join('')}
            </ul>
          </section>
          <section class="${styles.panel} ${styles.poll}">
            <h2>Spurning vikunnar</h2>
            <p>${escape(POLL.question)}</p>
            ${POLL.options.map(o => `<div class="${styles.pollBar}"><span style="width:${o.pct}%"></span><label>${escape(o.label)} · ${o.pct}%</label></div>`).join('')}
          </section>
        </aside>
      </div>`;
  }

  // ---------- news ----------

  private _newsPage(): string {
    return `
      ${this._pageHead('Fréttir', 'Fréttir', 'Það helsta sem er að gerast hjá okkur.')}
      <div class="${styles.inner} ${styles.pageBody}">
        <div class="${styles.panelHead}"><span></span>${this._sampleTag(this._news)}</div>
        <div class="${styles.newsList}">${this._news.map((n, i) => this._newsCard(n, i, i === 0)).join('')}</div>
      </div>`;
  }

  private _article(i: number): string {
    const n = this._news[i];
    if (!n) {
      return this._notFound();
    }
    const body = n.body && n.body.length ? n.body : [n.summary];
    const others = this._news.map((o, j) => ({ o, j })).filter(x => x.j !== i).slice(0, 3);
    return `
      ${this._pageHead(escape(n.title), `<a href="#/frettir">Fréttir</a>`)}
      <div class="${styles.inner} ${styles.pageBody} ${styles.articleLayout}">
        <article class="${styles.panel} ${styles.article}">
          <div class="${styles.articleImage}" ${n.image ? `style="background-image:url('${escape(n.image)}')"` : ''}></div>
          <p class="${styles.articleMeta}">${escape(this._fmt(n.date))}${n.author ? ' · ' + escape(n.author) : ''}${n.sample ? ` · <span class="${styles.sample}">Sýnigögn</span>` : ''}</p>
          ${body.map(p => `<p>${escape(p)}</p>`).join('')}
          ${n.url ? `<p><a class="${styles.button}" href="${escape(n.url)}">Opna fréttina í SharePoint</a></p>` : ''}
          <p><a class="${styles.backLink}" href="#/frettir">← Allar fréttir</a></p>
        </article>
        <aside class="${styles.panel}">
          <h2>Fleiri fréttir</h2>
          <ul class="${styles.linkList}">
            ${others.map(x => `<li><a href="#/frettir/${x.j}"><strong>${escape(x.o.title)}</strong><em>${escape(this._fmt(x.o.date))}</em></a></li>`).join('')}
          </ul>
        </aside>
      </div>`;
  }

  private _newsCard(n: INewsItem, i: number, lead: boolean): string {
    return `
      <a class="${styles.newsCard} ${lead ? styles.newsLead : ''}" href="#/frettir/${i}">
        <div class="${styles.newsImage}" ${n.image ? `style="background-image:url('${escape(n.image)}')"` : ''}></div>
        <div class="${styles.newsBody}">
          <time>${escape(this._fmt(n.date))}</time>
          <h3>${escape(n.title)}</h3>
          <p>${escape(n.summary)}</p>
        </div>
      </a>`;
  }

  // ---------- documents ----------

  private _docsPage(): string {
    const cats = this._docs.map(d => d.category).filter((c, i, a) => a.indexOf(c) === i).sort();
    return `
      ${this._pageHead('Skjöl', 'Skjöl', 'Handbækur, reglur, sniðmát og önnur sameiginleg skjöl.')}
      <div class="${styles.inner} ${styles.pageBody}">
        <section class="${styles.panel}" data-filterable>
          <div class="${styles.toolbar}">
            <input class="${styles.search}" type="search" placeholder="Leita í skjölum…" aria-label="Leita í skjölum" data-search />
            <div class="${styles.chips}">
              <button type="button" class="${styles.chip} ${styles.chipOn}" data-chip="*">Allt</button>
              ${cats.map(c => `<button type="button" class="${styles.chip}" data-chip="${escape(c)}">${escape(c)}</button>`).join('')}
            </div>
          </div>
          <div class="${styles.panelHead}"><span class="${styles.count}" data-count></span>${this._sampleTag(this._docs)}</div>
          <ul class="${styles.docs}" data-list>
            ${this._docs.map(d => this._docRow(d, true)).join('')}
          </ul>
          <p class="${styles.empty}" data-empty hidden>Ekkert skjal passar við leitina.</p>
        </section>
      </div>`;
  }

  private _docRow(d: IDocItem, filterable?: boolean): string {
    const attrs = filterable
      ? `data-item data-cat="${escape(d.category)}" data-text="${escape((d.name + ' ' + d.editor + ' ' + d.category).toLowerCase())}"`
      : '';
    const name = d.url
      ? `<a href="${escape(d.url)}" target="_blank" rel="noopener">${escape(d.name)}</a>`
      : `<span class="${styles.docName}" title="Sýniskjal, ekki til í raun">${escape(d.name)}</span>`;
    return `
      <li ${attrs}>
        <span class="${styles.docType}">${escape(this._ext(d.name))}</span>
        ${name}
        <span class="${styles.docMeta}">${escape(d.category)} · ${escape(d.editor)} · ${escape(this._fmt(d.modified))}</span>
      </li>`;
  }

  // ---------- calendar ----------

  private _calendarPage(param?: string): string {
    const now = new Date();
    let year = now.getFullYear();
    let month = now.getMonth();
    const m = param ? /^(\d{4})-(\d{2})$/.exec(param) : null;
    if (m) {
      year = parseInt(m[1], 10);
      month = Math.min(11, Math.max(0, parseInt(m[2], 10) - 1));
    }
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const lead = (first.getDay() + 6) % 7; // Monday-first
    const prev = new Date(year, month - 1, 1);
    const next = new Date(year, month + 1, 1);
    const key = (d: Date): string => `${d.getFullYear()}-${('0' + (d.getMonth() + 1)).slice(-2)}`;
    const inMonth = EVENTS.filter(e => e.date.getFullYear() === year && e.date.getMonth() === month);

    const cells: string[] = [];
    for (let i = 0; i < lead; i++) {
      cells.push(`<div class="${styles.calCell} ${styles.calBlank}"></div>`);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const evs = inMonth.filter(e => e.date.getDate() === d);
      const isToday = this._sameDay(date, now);
      const weekend = date.getDay() === 0 || date.getDay() === 6;
      cells.push(`
        <div class="${styles.calCell} ${isToday ? styles.calToday : ''} ${weekend ? styles.calWeekend : ''} ${evs.length ? styles.calHas : ''}">
          <span class="${styles.calNum}">${d}</span>
          ${evs.map(e => `<span class="${styles.calEvent}">${escape(e.title)}</span>`).join('')}
        </div>`);
    }

    const monthTitle = `${MONTHS[month].charAt(0).toUpperCase()}${MONTHS[month].substring(1)} ${year}`;
    return `
      ${this._pageHead('Viðburðir', 'Viðburðir', 'Fundir, fræðsla og gleði á næstunni.')}
      <div class="${styles.inner} ${styles.pageBody} ${styles.articleLayout}">
        <section class="${styles.panel}">
          <div class="${styles.calHead}">
            <a class="${styles.calNav}" href="#/vidburdir/${key(prev)}" aria-label="Fyrri mánuður">‹</a>
            <h2>${escape(monthTitle)}</h2>
            <a class="${styles.calNav}" href="#/vidburdir/${key(next)}" aria-label="Næsti mánuður">›</a>
          </div>
          <div class="${styles.calGrid}">
            ${DAYS_SHORT.map(d => `<div class="${styles.calDow}">${d}</div>`).join('')}
            ${cells.join('')}
          </div>
        </section>
        <aside class="${styles.panel}">
          <h2>Í ${escape(MONTHS[month])}</h2>
          ${inMonth.length
            ? `<ul class="${styles.events}">${inMonth.map(e => this._eventRow(e)).join('')}</ul>`
            : `<p class="${styles.empty}">Engir viðburðir skráðir í þessum mánuði.</p>`}
        </aside>
      </div>`;
  }

  private _upcoming(count: number): IEvent[] {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const future = EVENTS.filter(e => e.date >= start);
    return (future.length ? future : EVENTS.slice(-count)).slice(0, count);
  }

  private _eventRow(e: IEvent): string {
    return `
      <li>
        <span class="${styles.eventDate}"><b>${e.date.getDate()}</b>${MONTHS[e.date.getMonth()].substring(0, 3)}</span>
        <span><strong>${escape(e.title)}</strong><em>${escape(e.time)} · ${escape(e.place)}</em></span>
      </li>`;
  }

  // ---------- people ----------

  private _peoplePage(): string {
    const depts = PEOPLE.map(p => p.dept).filter((c, i, a) => a.indexOf(c) === i).sort();
    return `
      ${this._pageHead('Fólkið', 'Fólkið', 'Starfsmannaskrá. Finndu samstarfsfólk eftir nafni, starfi eða sviði.')}
      <div class="${styles.inner} ${styles.pageBody}" data-filterable>
        <div class="${styles.toolbar}">
          <input class="${styles.search}" type="search" placeholder="Leita að fólki…" aria-label="Leita að fólki" data-search />
          <div class="${styles.chips}">
            <button type="button" class="${styles.chip} ${styles.chipOn}" data-chip="*">Öll svið</button>
            ${depts.map(c => `<button type="button" class="${styles.chip}" data-chip="${escape(c)}">${escape(c)}</button>`).join('')}
          </div>
        </div>
        <div class="${styles.panelHead}"><span class="${styles.count}" data-count></span><span class="${styles.sample}">Sýnigögn</span></div>
        <div class="${styles.peopleGrid}" data-list>
          ${PEOPLE.map(p => `
            <div class="${styles.personCard}" data-item data-cat="${escape(p.dept)}" data-text="${escape((p.name + ' ' + p.role + ' ' + p.dept + ' ' + p.office).toLowerCase())}">
              ${this._avatar(p, true)}
              <strong>${escape(p.name)}</strong>
              <em>${escape(p.role)}</em>
              <span class="${styles.deptTag}" style="--dept:${DEPT_COLORS[p.dept] || '#0e3a4f'}">${escape(p.dept)}</span>
              <span class="${styles.personMeta}">${escape(p.office)} · Innanhúss ${escape(p.ext)}</span>
              ${p.isNew ? `<span class="${styles.newBadge}">Nýtt</span>` : ''}
            </div>`).join('')}
        </div>
        <p class="${styles.empty}" data-empty hidden>Enginn fannst.</p>
      </div>`;
  }

  private _avatar(p: IPerson, large?: boolean): string {
    const initials = p.name.split(' ').filter(w => w).map(w => w.charAt(0)).slice(0, 2).join('');
    return `<span class="${styles.avatar} ${large ? styles.avatarLarge : ''}" style="--dept:${DEPT_COLORS[p.dept] || '#0e3a4f'}">${escape(initials)}</span>`;
  }

  // ---------- HR ----------

  private _hrPage(): string {
    const pay = this._lastWeekday(new Date());
    return `
      ${this._pageHead('Mannauður', 'Mannauður', 'Orlof, laun, veikindi og fríðindi.')}
      <div class="${styles.inner} ${styles.pageBody}">
        <div class="${styles.stats}">
          <div class="${styles.stat}"><span>Orlofsdagar eftir</span><b>18</b><em>af 30 á orlofsárinu</em></div>
          <div class="${styles.stat}"><span>Næsti útborgunardagur</span><b>${pay.getDate()}. ${escape(MONTHS[pay.getMonth()].substring(0, 3))}</b><em>${escape(DAYS[pay.getDay()])}</em></div>
          <div class="${styles.stat}"><span>Líkamsræktarstyrkur</span><b>60.000 kr.</b><em>á ári, 22.500 kr. nýttar</em></div>
        </div>
        <p class="${styles.sampleNote}"><span class="${styles.sample}">Sýnigögn</span> Í raunverulegri útgáfu kæmu tölurnar úr mannauðskerfinu.</p>
        <div class="${styles.articleLayout}">
          <section class="${styles.panel}">
            <h2>Algengar spurningar</h2>
            <div class="${styles.faq}">
              ${HR_FAQ.map(f => `<details><summary>${escape(f.q)}</summary><p>${escape(f.a)}</p></details>`).join('')}
            </div>
          </section>
          <aside class="${styles.panel}" id="launasedlar">
            <h2>Launaseðlar</h2>
            <p class="${styles.muted}">Launaseðlar birtast í Mannauði og í heimabanka síðasta virka dag mánaðarins.</p>
            <ul class="${styles.linkList}">
              <li><a href="#/mannaudur"><strong>Nóvember 2026</strong><em>Greitt 30. nóvember</em></a></li>
              <li><a href="#/mannaudur"><strong>Október 2026</strong><em>Greitt 30. október</em></a></li>
              <li><a href="#/mannaudur"><strong>September 2026</strong><em>Greitt 30. september</em></a></li>
            </ul>
            <p><a class="${styles.backLink}" href="#/skjol">Jafnlaunastefna og reglur í Skjölum →</a></p>
          </aside>
        </div>
      </div>`;
  }

  // ---------- IT help ----------

  private _itPage(): string {
    const label: { [s: string]: string } = { ok: 'Í lagi', warn: 'Viðhald', down: 'Bilun' };
    return `
      ${this._pageHead('Tölvuaðstoð', 'Tölvuaðstoð', 'Staða kerfa og beiðnir til tæknisviðs.')}
      <div class="${styles.inner} ${styles.pageBody} ${styles.articleLayout}">
        <section class="${styles.panel}">
          <h2>Senda beiðni</h2>
          <form class="${styles.form}" data-it-form>
            <label>Hvað varðar beiðnin?
              <select name="cat">
                <option>Tölva eða skjár</option><option>Aðgangur eða lykilorð</option>
                <option>Prentari</option><option>Hugbúnaður</option><option>Annað</option>
              </select>
            </label>
            <label>Lýsing
              <textarea name="desc" rows="4" placeholder="Hvað gerðist og hvenær?" required></textarea>
            </label>
            <fieldset>
              <legend>Forgangur</legend>
              <label class="${styles.radio}"><input type="radio" name="prio" value="Lágur" checked /> Lágur</label>
              <label class="${styles.radio}"><input type="radio" name="prio" value="Venjulegur" /> Venjulegur</label>
              <label class="${styles.radio}"><input type="radio" name="prio" value="Brýnn" /> Brýnn</label>
            </fieldset>
            <button type="submit" class="${styles.button}">Senda beiðni</button>
          </form>
          <div class="${styles.confirm}" data-it-confirm hidden></div>
        </section>
        <aside class="${styles.panel}">
          <h2>Staða kerfa</h2>
          <ul class="${styles.status}">
            ${IT_STATUS.map(s => `
              <li><span class="${styles.dot} ${s.state === 'ok' ? styles.dotOk : s.state === 'warn' ? styles.dotWarn : styles.dotDown}" title="${label[s.state]}"></span>
              <span><strong>${escape(s.name)}</strong><em>${escape(s.note)}</em></span></li>`).join('')}
          </ul>
          <p class="${styles.muted}">Neyðarsími tæknisviðs: innanhúss 299</p>
        </aside>
      </div>`;
  }

  private _notFound(): string {
    return `
      ${this._pageHead('Síða fannst ekki', 'Villa')}
      <div class="${styles.inner} ${styles.pageBody}">
        <section class="${styles.panel}"><p>Þessi síða er ekki til. <a class="${styles.backLink}" href="#/">Fara á forsíðu →</a></p></section>
      </div>`;
  }

  // ---------- behaviour ----------

  private _bind(): void {
    this.domElement.querySelectorAll<HTMLElement>('[data-filterable]').forEach(wrap => {
      const apply = (): void => this._applyFilter(wrap);
      const input = wrap.querySelector<HTMLInputElement>('[data-search]');
      if (input) {
        input.addEventListener('input', apply);
      }
      wrap.querySelectorAll<HTMLButtonElement>('[data-chip]').forEach(chip => {
        chip.addEventListener('click', () => {
          wrap.querySelectorAll('[data-chip]').forEach(c => c.classList.remove(styles.chipOn));
          chip.classList.add(styles.chipOn);
          apply();
        });
      });
      apply();
    });

    const form = this.domElement.querySelector<HTMLFormElement>('[data-it-form]');
    const confirm = this.domElement.querySelector<HTMLElement>('[data-it-confirm]');
    if (form && confirm) {
      form.addEventListener('submit', ev => {
        ev.preventDefault();
        const data = new FormData(form);
        const ref = 'TA-' + (1000 + Math.floor(Math.random() * 9000));
        confirm.innerHTML = `
          <strong>Beiðni ${ref} móttekin.</strong>
          <p>${escape(String(data.get('cat')))} · forgangur ${escape(String(data.get('prio')))}</p>
          <p class="${styles.muted}">Þetta er sýnidæmi: beiðnin var ekki send neitt.</p>
          <button type="button" class="${styles.chip}" data-it-again>Senda aðra beiðni</button>`;
        form.hidden = true;
        confirm.hidden = false;
        const again = confirm.querySelector('[data-it-again]');
        if (again) {
          again.addEventListener('click', () => { form.reset(); form.hidden = false; confirm.hidden = true; });
        }
      });
    }
  }

  private _applyFilter(wrap: HTMLElement): void {
    const input = wrap.querySelector<HTMLInputElement>('[data-search]');
    const q = input ? input.value.trim().toLowerCase() : '';
    const active = wrap.querySelector<HTMLElement>(`.${styles.chipOn}`);
    const cat = active ? active.getAttribute('data-chip') : '*';
    let shown = 0;
    wrap.querySelectorAll<HTMLElement>('[data-item]').forEach(item => {
      const ok = (cat === '*' || item.getAttribute('data-cat') === cat) &&
        (!q || (item.getAttribute('data-text') || '').indexOf(q) >= 0);
      item.hidden = !ok;
      shown += ok ? 1 : 0;
    });
    const count = wrap.querySelector<HTMLElement>('[data-count]');
    if (count) {
      count.textContent = `${shown} ${shown === 1 ? 'niðurstaða' : 'niðurstöður'}`;
    }
    const empty = wrap.querySelector<HTMLElement>('[data-empty]');
    if (empty) {
      empty.hidden = shown > 0;
    }
  }

  // ---------- helpers ----------

  private _panelHead(title: string, href: string, linkText: string, items?: Array<{ sample?: boolean }>): string {
    return `<div class="${styles.panelHead}"><h2>${title}</h2><span class="${styles.headRight}">${items ? this._sampleTag(items) : ''}<a class="${styles.moreLink}" href="${href}">${linkText} →</a></span></div>`;
  }

  private _sampleTag(items: Array<{ sample?: boolean }>): string {
    return items.length && items[0].sample ? `<span class="${styles.sample}">Sýnigögn</span>` : '';
  }

  // SharePoint pages do not reliably honour the is-IS locale in toLocaleDateString,
  // so Icelandic names are spelled out here.
  private _fmt(d: Date): string {
    return `${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  private _sameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  private _lastWeekday(ref: Date): Date {
    const d = new Date(ref.getFullYear(), ref.getMonth() + 1, 0);
    while (d.getDay() === 0 || d.getDay() === 6) {
      d.setDate(d.getDate() - 1);
    }
    return d;
  }

  private _ext(name: string): string {
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.substring(dot + 1).toUpperCase().substring(0, 4) : 'SKJAL';
  }

  private async _get<T>(url: string): Promise<T[]> {
    try {
      const res = await this.context.spHttpClient.get(url, SPHttpClient.configurations.v1, {
        headers: { Accept: 'application/json;odata=nometadata' }
      });
      if (!res.ok) {
        return [];
      }
      const json = await res.json();
      return (json.value || []) as T[];
    } catch {
      return [];
    }
  }

  private async _loadNews(): Promise<INewsItem[]> {
    const web = this.context.pageContext.web;
    const url = `${web.absoluteUrl}/_api/web/GetList('${web.serverRelativeUrl.replace(/\/$/, '')}/SitePages')/items` +
      `?$select=Title,Description,BannerImageUrl,FileRef,FirstPublishedDate&$filter=PromotedState eq 2` +
      `&$orderby=FirstPublishedDate desc&$top=12`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = await this._get<any>(url);
    return rows.map(r => ({
      title: r.Title,
      summary: r.Description || '',
      url: r.FileRef,
      image: r.BannerImageUrl && r.BannerImageUrl.Url ? r.BannerImageUrl.Url : undefined,
      date: new Date(r.FirstPublishedDate)
    }));
  }

  private async _loadDocs(): Promise<IDocItem[]> {
    const web = this.context.pageContext.web;
    const url = `${web.absoluteUrl}/_api/web/GetList('${web.serverRelativeUrl.replace(/\/$/, '')}/Shared Documents')/items` +
      `?$select=FileLeafRef,FileRef,Modified,Editor/Title&$expand=Editor&$filter=FSObjType eq 0` +
      `&$orderby=Modified desc&$top=50`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = await this._get<any>(url);
    return rows.map(r => ({
      name: r.FileLeafRef,
      url: `${r.FileRef}?web=1`,
      modified: new Date(r.Modified),
      editor: r.Editor ? r.Editor.Title : '',
      category: 'Skjöl'
    }));
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          header: { description: strings.PropertyPaneDescription },
          groups: [
            {
              groupName: strings.BasicGroupName,
              groupFields: [
                PropertyPaneTextField('companyName', { label: strings.CompanyNameFieldLabel }),
                PropertyPaneTextField('tagline', { label: strings.TaglineFieldLabel })
              ]
            }
          ]
        }
      ]
    };
  }
}
