/* 운영자 화면 (폰 우선) — 공용 계정, 임운택·신해원 요원증의 [운영진 전환]으로만 들어옴 */
'use strict';
const A = (action, p) => get(action, adminParams(p));
const AP = (action, p) => post(action, adminParams(p));

/* S90 운영 홈 */
screen('admin', { title: '운영 홈', admin: true }, async ({ el }) => {
  const h = await A('admin.home');
  el.innerHTML = `${header('운영 홈', 'OPERATIONS')}
    <div class="panel" style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px">${[['오늘 기록', h.오늘기록수], ['오늘 취소', h.오늘취소수], ['모집 중 사다리', h.모집중사다리], ['진행 중 귀전', h.진행중귀전], ['제작 중 이매', h.제작중이매]].map(([k, v]) => `<div class="col" style="gap:2px"><span class="small sub">${k}</span><b class="mono" style="font-size:22px">${v}</b></div>`).join('')}</div>
    ${ADMIN_MENU.map((g) => `<div class="sec"><div class="t"><h2>${g.title}</h2></div><div class="grid4">${g.items.map(([n, hh, k]) => `<a class="ico" href="#${hh}"><span class="b" style="background:#7A1F1A">${svg(ICO[k])}</span><span class="l">${esc(n)}</span></a>`).join('')}</div></div>`).join('')}
    ${h.미접속 && h.미접속.length ? `<div class="panel col"><h2>최근 ${esc((S.boot.설정 || {}).미접속_알림일 || 7)}일 앱 활동 없음 · ${h.미접속.length}명</h2><div class="small" style="line-height:1.9">${h.미접속.map((x) => `${esc(x.이름)} <span class="tiny sub">${x.마지막 ? '마지막 ' + esc(x.마지막.slice(5)) : '기록 없음'}</span>`).join('<br>')}</div><span class="tiny sub">앱을 열어 홈이나 화면을 본 날을 셉니다(12/20부터 기록).</span></div>` : ''}
    <div class="panel"><h2>최근 운영 기록</h2>${h.최근운영.length ? h.최근운영.map((x) => `<div class="between small" style="padding:3px 0"><span>${esc(x.동작)} ${esc(x.대상)}</span><span class="sub">${esc(x.일시)}</span></div>`).join('') : '<span class="small sub">없음</span>'}</div>
    <div class="panel col"><button class="btn ghost full" data-rebuild>요약 다시 계산</button><button class="btn ghost full" onclick="S.adminMode=false;LS.set('adminMode',false);go('id')">요원으로 돌아가기</button></div>`;
  $('[data-rebuild]', el).onclick = async () => { try { const r = await AP('admin.rebuild'); toast(`${r.다시계산}명 다시 계산 · 합계 ${P(r.합계잔액)}`); } catch (e) { fail(e); } };
});

/* S91 멤버·직급·사진 */
screen('admin/members', { title: '멤버', admin: true }, async ({ el }) => {
  const draw = async () => {
    const r = await A('admin.members');
    el.innerHTML = `${header('멤버·직급·사진', 'OPERATIONS / MEMBERS')}<div class="panel col"><button class="btn full" data-add>멤버 추가</button></div>
      ${TEAMS.map((t) => `<div style="padding:0 16px"><h2 class="date-h"><span class="teamdot" style="background:${teamColor(t)}"></span> ${t}</h2><div class="list">${r.멤버.filter((m) => m.팀 === t).map((m) => `<button class="li" data-m="${esc(m.번호)}">${photo(m, 'sm')}<div class="grow col" style="gap:2px"><span class="tt">${esc(m.이름)} ${m.운영진 ? '<span class="tiny" style="color:#7A1F1A">운영진</span>' : ''}</span><span class="ss">${esc(m.직급)} · No.${esc(m.번호)} · 가입 ${esc(m.가입일)}${m.동화율 !== null && m.동화율 !== undefined ? ` · 동화율 ${m.동화율}%` : ''}</span></div></button>`).join('')}</div></div>`).join('')}
      ${r.직급변경.length ? `<div class="panel"><h2>직급 변경 이력</h2>${r.직급변경.map((x) => `<div class="small">${esc(x.이름)} · ${esc(x.이전)} → ${esc(x.이후)} (${esc(x.변경일)})</div>`).join('')}</div>` : ''}`;
    $('[data-add]', el).onclick = () => edit(null);
    $$('[data-m]', el).forEach((b) => (b.onclick = () => edit(r.멤버.find((m) => m.번호 === b.dataset.m))));
  };
  const edit = (m) => {
    const md = modal(`<h3>${m ? esc(m.이름) + ' 수정' : '멤버 추가'}</h3><div class="col">
      <label class="fld">이름 (밴드 표기, 예: 임운택 33)<input class="inp" data-f="이름" value="${esc(m ? m.이름 : '')}"></label>
      <label class="fld">팀<select class="inp" data-f="팀">${TEAMS.map((t) => `<option ${m && m.팀 === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="fld">직급<select class="inp" data-f="직급">${['팀장', '선임 요원', '요원'].map((t) => `<option ${(m ? m.직급 : '요원') === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${m ? '<label class="fld">직급 변경일 (직급을 바꿀 때만, 다음 주간 포인트부터 반영)<input class="inp" type="date" data-f="직급변경일"></label>' : ''}
      <label class="fld">가입일<input class="inp" type="date" data-f="가입일" value="${esc(m ? m.가입일 : '')}"></label>
      ${m ? `<label class="fld">동화율 (%) · 비우면 표시 안 함<input class="inp" type="number" min="0" max="100" data-f="동화율" value="${m.동화율 === null || m.동화율 === undefined ? '' : esc(m.동화율)}"></label>` : ''}
      ${m ? `<label class="fld">사진 (고르면 줄여서 올림)<input class="inp" type="file" accept="image/*" data-photo></label>` : '<span class="tiny sub">추가하면 고정 번호가 자동으로 붙고 시작 포인트 150P가 기록됩니다.</span>'}
      </div><div class="acts">${m ? '<button class="btn ghost" data-del style="color:var(--red)">내보내기</button>' : ''}<button class="btn ghost" data-x>닫기</button><button class="btn" data-ok>저장</button></div>`);
    const val = (k) => ($(`[data-f="${k}"]`, md) || {}).value;
    $('[data-x]', md).onclick = () => md.close();
    $('[data-ok]', md).onclick = async () => {
      try {
        if (m) {
          const p = { 번호: m.번호, 이름: val('이름'), 팀: val('팀'), 가입일: val('가입일') };
          if (val('동화율') !== '' && Number(val('동화율')) !== m.동화율) p.동화율 = Number(val('동화율'));
          if (val('직급') !== m.직급) { p.직급 = val('직급'); if (val('직급변경일')) p.직급변경일 = val('직급변경일'); }
          await AP('admin.member.save', p);
          const f = $('[data-photo]', md).files[0];
          if (f) await AP('admin.photo.upload', { 번호: m.번호, 이미지: await shrinkImage(f, 360) });
        } else await AP('admin.member.add', { 이름: val('이름'), 팀: val('팀'), 직급: val('직급'), 가입일: val('가입일') });
        md.close(); S.boot = await get('boot'); toast('저장했습니다.'); draw();
      } catch (e) { fail(e); }
    };
    const del = $('[data-del]', md); if (del) del.onclick = async () => {
      if (!(await confirmBox({ title: `${m.이름}을(를) 내보낼까요?`, body: '멤버 탭에서 줄이 지워집니다. 기록은 남고, 같은 번호로 다시 추가하면 누적이 복구됩니다.', ok: '내보내기', danger: true }))) return;
      try { await AP('admin.member.remove', { 번호: m.번호 }); md.close(); S.boot = await get('boot'); draw(); } catch (e) { fail(e); }
    };
  };
  await draw();
});
/** 사진을 브라우저에서 줄여 dataURL로 */
function shrinkImage(file, max) {
  return new Promise((res, rej) => {
    const r = new FileReader(); r.onerror = rej;
    r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.85)); }; im.onerror = rej; im.src = r.result; };
    r.readAsDataURL(file);
  });
}

/* S92 운영진 지급 (포인트 · 선물 · 이매 완성) */
const GRANT_ITEMS = ['스토리 참여', '까메오', '시나리오 기획·진행', '창작 설정 채택', '메인 스토리 보고서', '이벤트 순위', '이월 조정', '기타'];
screen('admin/grant', { title: '운영진 지급', admin: true }, async ({ el }) => {
  let mode = 'point'; const sel = new Set(); let same = true;
  const draw = async () => {
    const im = mode === 'imae' ? await A('admin.imae.list') : null;
    el.innerHTML = `${header('운영진 지급', 'OPERATIONS / GRANT')}<div class="chips" style="padding:0 16px"><button class="chip ${mode === 'point' ? 'on' : ''}" data-mode="point">포인트</button><button class="chip ${mode === 'gift' ? 'on' : ''}" data-mode="gift">선물</button><button class="chip ${mode === 'imae' ? 'on' : ''}" data-mode="imae">이매 완성</button></div>
    ${mode === 'imae' ? `<div style="padding:10px 16px">${im.제작중.length ? `<div class="list">${im.제작중.map((x) => `<div class="li"><div class="grow col" style="gap:2px"><span class="tt">${esc(x.이름)}</span><span class="ss">${esc(label(x.요원))} · ${esc(x.받은일시)}${x.메모 ? ' · ' + esc(x.메모) : ''}</span></div><button class="btn sm" data-done="${esc(x.소지품ID)}" data-n="${esc(x.이름)}">완성</button></div>`).join('')}</div>` : '<div class="empty">제작 중인 의뢰가 없습니다.</div>'}</div>` : `
    <div class="panel col"><b>받는 요원 (${sel.size}명)</b>${TEAMS.map((t) => `<div class="col" style="gap:4px"><div class="between"><span class="small"><span class="teamdot" style="background:${teamColor(t)}"></span> ${t}</span><button class="btn ghost sm" data-all="${t}">팀 전체</button></div>
      <div class="chips">${S.boot.멤버.filter((m) => m.팀 === t).map((m) => `<button class="chip ${sel.has(m.번호) ? 'on' : ''}" data-s="${esc(m.번호)}">${esc(m.이름.split(' ')[0])}</button>`).join('')}</div></div>`).join('')}</div>
    <div class="panel col">${mode === 'point' ? `<label class="fld">항목<select class="inp" data-item>${GRANT_ITEMS.map((x) => `<option>${x}</option>`).join('')}</select></label>
      <div class="seg" style="align-self:flex-start"><button class="${same ? 'on' : ''}" data-same="1">모두 같게</button><button class="${same ? '' : 'on'}" data-same="0">사람마다 따로</button></div>
      ${same ? '<label class="fld">금액 (회수는 음수)<input class="inp mono" type="number" data-amt step="1"></label>' : [...sel].map((no) => `<label class="fld">${esc(label(member(no)))}<input class="inp mono" type="number" data-each="${esc(no)}" step="1"></label>`).join('')}`
      : `<label class="fld">품목 (공작소 품목 이름이나 직접 입력)<input class="inp" data-gift list="gmlist"><datalist id="gmlist"></datalist></label><label class="fld">수량<input class="inp" type="number" data-qty value="1" min="1"></label>`}
      <label class="fld">메모<input class="inp" data-memo maxlength="100"></label><button class="btn full" data-go>${mode === 'point' ? '미리보기 → 지급' : '선물하기'}</button></div>`}`;
    $$('[data-mode]', el).forEach((b) => (b.onclick = () => { mode = b.dataset.mode; draw(); }));
    $$('[data-s]', el).forEach((b) => (b.onclick = () => { sel.has(b.dataset.s) ? sel.delete(b.dataset.s) : sel.add(b.dataset.s); draw(); }));
    $$('[data-all]', el).forEach((b) => (b.onclick = () => { const ms = S.boot.멤버.filter((m) => m.팀 === b.dataset.all); const allOn = ms.every((m) => sel.has(m.번호)); ms.forEach((m) => (allOn ? sel.delete(m.번호) : sel.add(m.번호))); draw(); }));
    $$('[data-same]', el).forEach((b) => (b.onclick = () => { same = b.dataset.same === '1'; draw(); }));
    $$('[data-done]', el).forEach((b) => (b.onclick = async () => { const nm = await promptBox({ title: '완성 처리', body: '완성품 이름을 확인해 주세요 (그대로 두어도 됩니다).', value: b.dataset.n }); if (nm === null) return; try { await AP('admin.imae.done', { 소지품ID: b.dataset.done, 이름: nm }); toast('완성 처리했습니다. 요원에게 알림이 갑니다.'); draw(); } catch (e) { fail(e); } }));
    const dl = $('#gmlist', el); if (dl) get('catalog', { 상점: '공작소' }).then((c) => { dl.innerHTML = c.품목.map((x) => `<option value="${esc(x.이름)}">`).join(''); }).catch(() => {});
    const go2 = $('[data-go]', el); if (go2) go2.onclick = async () => {
      if (!sel.size) return toast('받는 요원을 골라 주세요.');
      const memo = $('[data-memo]', el).value;
      if (mode === 'point') {
        const item = $('[data-item]', el).value;
        const targets = [...sel].map((no) => ({ 번호: no, 금액: parseInt(same ? $('[data-amt]', el).value : $(`[data-each="${no}"]`, el).value, 10) }));
        if (targets.some((t) => !Number.isFinite(t.금액) || t.금액 === 0)) return toast('금액을 모두 적어 주세요.');
        const body = `<div class="list">${targets.map((t) => `<div class="li"><span class="grow">${esc(label(member(t.번호)))}</span><b class="mono">${sgn(t.금액)}P</b></div>`).join('')}</div><p class="small sub">${esc(item)}${memo ? ' · ' + esc(memo) : ''}</p>`;
        if (!(await confirmBox({ title: `${targets.length}명에게 지급합니다`, body, ok: '지급' }))) return;
        try { const r = await AP('admin.grant', { 대상: targets, 항목: item, 메모: memo }); toast(`${r.지급.length}명에게 지급했습니다.`); sel.clear(); draw(); } catch (e) { fail(e); }
      } else {
        const g = $('[data-gift]', el).value.trim(); if (!g) return toast('품목을 적어 주세요.');
        if (!(await confirmBox({ title: `${sel.size}명에게 선물합니다`, body: `${esc(g)} × ${$('[data-qty]', el).value}`, ok: '선물' }))) return;
        try { await AP('admin.gift', { 대상: [...sel], 품목: g, 수량: Number($('[data-qty]', el).value) || 1, 메모: memo }); toast('선물했습니다.'); sel.clear(); draw(); } catch (e) { fail(e); }
      }
    };
  };
  await draw();
});

/* S93 이벤트 기간·가격 설정 */
const EDITABLE = ['취소가능분', '큰주문기준', '하루1회제한', '사다리_하루1회', '구내식당_매일열림', '해월당_참가비', '귀전_참가비', '귀전_첫성공', '귀전_추가성공', '귀전_최대회수', '사다리_참가비', '사다리_상금5칸', '식권가격', '도원경가격', '바_구분별가격', '카페_VIP33', '카페_VIP50', '카페_메뉴외가격', '글보상_로그글기준', '글보상_로그그림', '글보상_보고서기준', '글보상_팀보너스', '주제출한도', '입양_첫알', '입양_두번째알', '이매_1회', '이매_2회', '이매_급행', '스탬프_필요수', '스탬프_적립방식', '구내식당_특식요일', '인연_문양수', '동화율_효과', '미접속_알림일', '도원경_최소글자', '주간_요원', '주간_선임', '주간_팀장', '앱주소'];
const FREE_OPTS = ['해월당', '귀전', '사다리', '카페', '백일몽', '구내식당', '도원경', '특식 날'];
const BONUS_OPTS = ['로그(글)', '로그(그림)', '보고서', '시민 구호', '현장 잔재'];
const CODE2NAME = { SKDAY: '특식 날', HW: '해월당', GJ: '귀전', SD: '사다리', CF: '카페', BM: '백일몽', SK: '구내식당', DW: '도원경', LG: '로그(글)', LD: '로그(그림)', BG: '보고서', GH: '시민 구호', JJ: '현장 잔재' };
screen('admin/settings', { title: '설정', admin: true }, async ({ el }) => {
  const r = await A('admin.settings');
  let evs = r.이벤트.map((e) => ({ 이름: e.이름, 시작: e.시작.slice(0, 16), 종료: e.종료.slice(0, 16), 무료대상: e.무료대상.map((c) => CODE2NAME[c] || c), 글보너스: e.글보너스, 보너스대상: e.보너스대상.map((c) => CODE2NAME[c] || c) }));
  const draw = () => {
    el.innerHTML = `${header('이벤트·가격 설정', 'OPERATIONS / SETTINGS')}
      <div class="panel col"><div class="between"><h2 style="margin:0">이벤트</h2><button class="btn sm" data-addev>이벤트 추가</button></div>
      ${evs.map((e, i) => `<div class="col" style="border:1px solid var(--line);border-radius:10px;padding:10px;gap:6px"><input class="inp" data-e="${i}" data-k="이름" value="${esc(e.이름)}" placeholder="이벤트 이름">
        <div class="row"><input class="inp" type="datetime-local" data-e="${i}" data-k="시작" value="${esc(e.시작.replace(' ', 'T'))}"><input class="inp" type="datetime-local" data-e="${i}" data-k="종료" value="${esc(e.종료.replace(' ', 'T'))}"></div>
        <span class="small sub">무료 대상</span><div class="chips">${FREE_OPTS.map((f) => `<button class="chip ${e.무료대상.includes(f) ? 'on' : ''}" data-ef="${i}" data-v="${f}">${f}</button>`).join('')}</div>
        <div class="row"><label class="fld grow">글 보상 보너스 P<input class="inp" type="number" data-e="${i}" data-k="글보너스" value="${e.글보너스 || 0}"></label></div>
        <div class="chips">${BONUS_OPTS.map((f) => `<button class="chip ${e.보너스대상.includes(f) ? 'on' : ''}" data-eb="${i}" data-v="${f}">${f}</button>`).join('')}</div><span class="tiny sub">보너스 대상을 비우면 글 보상 전체에 붙습니다.</span>
        <button class="btn ghost sm" data-delev="${i}" style="color:var(--red)">이 이벤트 지우기</button></div>`).join('')}
      <button class="btn full" data-saveev>이벤트 저장</button></div>
      <div class="panel col"><h2 style="margin:0">가격·규칙</h2><span class="tiny sub">메뉴·품목 가격은 시트 [품목] 탭에서 고칩니다.</span>
      ${r.설정.filter((s) => EDITABLE.includes(s.키)).map((s) => `<label class="fld">${esc(s.키)}${s.설명 ? ` <span class="tiny mute">${esc(s.설명)}</span>` : ''}<input class="inp" data-set="${esc(s.키)}" value="${esc(s.값)}"></label>`).join('')}
      <button class="btn full" data-saveset>가격·규칙 저장</button></div>`;
    const sync = () => $$('[data-e]', el).forEach((inp) => { const e = evs[inp.dataset.e]; let v = inp.value; if (inp.dataset.k === '시작' || inp.dataset.k === '종료') v = v.replace('T', ' '); e[inp.dataset.k] = v; });
    $('[data-addev]', el).onclick = () => { sync(); const t = clock(); evs.push({ 이름: '', 시작: '', 종료: '', 무료대상: [], 글보너스: 0, 보너스대상: [] }); draw(); };
    $$('[data-delev]', el).forEach((b) => (b.onclick = () => { sync(); evs.splice(+b.dataset.delev, 1); draw(); }));
    $$('[data-ef]', el).forEach((b) => (b.onclick = () => { sync(); const a = evs[b.dataset.ef].무료대상; const i = a.indexOf(b.dataset.v); i >= 0 ? a.splice(i, 1) : a.push(b.dataset.v); draw(); }));
    $$('[data-eb]', el).forEach((b) => (b.onclick = () => { sync(); const a = evs[b.dataset.eb].보너스대상; const i = a.indexOf(b.dataset.v); i >= 0 ? a.splice(i, 1) : a.push(b.dataset.v); draw(); }));
    $('[data-saveev]', el).onclick = async () => { sync(); try { await AP('admin.event.save', { 이벤트: evs }); S.boot = await get('boot'); toast('이벤트를 저장했습니다.'); } catch (e) { fail(e); } };
    $('[data-saveset]', el).onclick = async () => {
      const vals = {}; $$('[data-set]', el).forEach((i) => { const o = r.설정.find((s) => s.키 === i.dataset.set); if (String(o.값) !== i.value) vals[i.dataset.set] = /^-?\d+$/.test(i.value) ? Number(i.value) : i.value; });
      if (!Object.keys(vals).length) return toast('바뀐 값이 없습니다.');
      try { await AP('admin.settings.save', { 값: vals }); S.boot = await get('boot'); toast(`${Object.keys(vals).length}개를 저장했습니다.`); } catch (e) { fail(e); }
    };
  };
  draw();
});

/* S94 발급 번호 조회 · 취소 */
screen('admin/lookup', { title: '조회', admin: true }, async ({ el, params }) => {
  const draw = async (no) => {
    const cx = await A('admin.cancels');
    el.innerHTML = `${header('발급 번호 조회', 'OPERATIONS / LOOKUP')}<div class="panel col"><div class="row"><input class="inp mono" data-no placeholder="예: CF-261221-42" value="${esc(no || '')}" style="text-transform:uppercase"><button class="btn" data-go>조회</button></div></div>
      <div data-res></div><div class="panel"><h2>최근 취소</h2>${cx.취소.length ? cx.취소.map((x) => `<div class="small" style="padding:4px 0;border-top:1px solid var(--line)"><b class="mono">${esc(x.원래)}</b> · ${esc(x.누가)} · ${esc(x.대상)}<br><span class="sub">${esc(x.일시)}${x.사유 ? ' · ' + esc(x.사유) : ''}</span></div>`).join('') : '<span class="small sub">없음</span>'}</div>`;
    const run = async () => {
      const v = $('[data-no]', el).value.trim().toUpperCase(); if (!v) return;
      const res = $('[data-res]', el);
      try {
        const r = await A('lookup', { 발급번호: v });
        res.innerHTML = `<div class="panel col"><div class="between"><b class="mono">${esc(r.발급번호)}</b><b style="color:${r.상태 === '정상' ? 'var(--green)' : 'var(--red)'}">${esc(r.상태)}</b></div>
          ${r.doc ? `<div style="display:flex;justify-content:center;overflow:auto"><div data-doc style="cursor:pointer">${renderDoc(r.doc)}</div></div>
          <div class="small">${r.원본.map((o) => `${esc(o.일시)} · ${esc(o.대상)} ${sgn(o.증감)}P${o.잔액 !== null ? ` → ${fmt(o.잔액)}P` : ''} (행위: ${esc(o.행위)})`).join('<br>')}</div>
          ${r.상태 === '정상' && r.doc.코드 !== 'CX' ? '<button class="btn red full" data-cancel>운영자 취소</button>' : ''}` : ''}</div>`;
        const d = $('[data-doc]', res); if (d) d.onclick = () => openDoc(Object.assign({}, r.doc, { 취소가능초: 0 }));
        const cb = $('[data-cancel]', res); if (cb) cb.onclick = async () => {
          const reason = await promptBox({ title: '운영자 취소', body: '반대 금액 줄을 넣어 되돌립니다. 사유를 적어 주세요.', placeholder: '사유', ok: '취소 처리' });
          if (reason === null) return;
          try { await AP('admin.cancel', { 발급번호: v, 사유: reason || '운영자 취소' }); toast('취소했습니다.'); draw(v); } catch (e) { fail(e); }
        };
      } catch (e) { res.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
    };
    $('[data-go]', el).onclick = run; $('[data-no]', el).onkeydown = (e) => { if (e.key === 'Enter') run(); };
    if (no) run();
  };
  await draw(params[0]);
});

/* S95 사다리 판 관리 */
screen('admin/ladder', { title: '사다리 판', admin: true }, async ({ el }) => {
  const draw = async () => {
    const r = await A('admin.ladder');
    el.innerHTML = `${header('사다리 판 관리', 'OPERATIONS / LADDER')}<div style="padding:0 16px">${r.모집.length ? r.모집.map((b) => `<div class="panel" style="margin:12px 0 0"><div class="between"><b>${b.판번호}번 판 · ${b.참가수}/5</b><span class="small sub">${esc(b.연일시)}</span></div>
      <div class="small" style="margin:6px 0">${b.칸.map((s) => `${s.칸}칸 ${s.요원 ? esc(s.요원.이름) : '-'}`).join(' · ')}</div>
      <div class="row"><button class="btn ghost sm grow" data-close="${b.판번호}" style="color:var(--red)">강제 해산 (환불)</button><button class="btn sm grow" data-start="${b.판번호}">지금 인원으로 시작</button></div></div>`).join('') : '<div class="empty">모집 중인 판이 없습니다.</div>'}</div>`;
    $$('[data-close]', el).forEach((b) => (b.onclick = async () => { if (!(await confirmBox({ title: `${b.dataset.close}번 판을 해산할까요?`, body: '참가비를 모두 돌려드립니다.', ok: '해산', danger: true }))) return; try { await AP('admin.ladder.close', { 판번호: b.dataset.close }); draw(); } catch (e) { fail(e); } }));
    $$('[data-start]', el).forEach((b) => (b.onclick = async () => { if (!(await confirmBox({ title: `${b.dataset.start}번 판을 지금 시작할까요?`, body: '빈 칸은 비워 둔 채 결과를 확정합니다.', ok: '시작' }))) return; try { await AP('admin.ladder.start', { 판번호: b.dataset.start }); toast('시작했습니다.'); draw(); } catch (e) { fail(e); } }));
  };
  await draw();
});

/* S96 포인트 현황 (운영진만, 순위 없음) */
screen('admin/board', { title: '포인트 현황', admin: true }, async ({ el }) => {
  const r = await A('admin.board');
  el.innerHTML = `${header('포인트 현황', 'OPERATIONS / BOARD')}<p class="small sub" style="margin:0 20px">운영진만 보는 화면입니다. 줄을 누르면 그 요원의 기록.</p>
    ${TEAMS.map((t) => `<div style="padding:0 16px"><h2 class="date-h"><span class="teamdot" style="background:${teamColor(t)}"></span> ${t}</h2><div class="list">${r.현황.filter((x) => x.요원.팀 === t).map((x) => `<button class="li" data-no="${esc(x.요원.번호)}"><div class="grow col" style="gap:2px"><span class="tt">${esc(x.요원.이름)} ${x.비공개 ? '🔒' : ''}</span><span class="ss">${esc(x.요원.직급)} · 이번 주 받음 ${fmt(x.이번주받음)} · 순변동 ${sgn(x.이번주순변동)}</span></div><b class="mono">${P(x.잔액)}</b></button>`).join('')}</div></div>`).join('')}`;
  $$('[data-no]', el).forEach((b) => (b.onclick = async () => {
    try {
      const l = await A('admin.ledger', { 번호: b.dataset.no });
      modal(`<h3>${esc(label(l.요원))} · ${P(l.잔액)}</h3><div class="list" style="max-height:60vh;overflow:auto">${l.줄.map((x) => `<div class="li"><div class="grow col" style="gap:2px"><span class="tt">${esc(x.항목명)}${x.취소됨 ? ' <span class="cx">취소됨</span>' : ''}</span><span class="ss">${esc(x.한줄)}</span><span class="tiny mute">${esc(x.일시표시)} · <span class="mono">${esc(x.발급번호)}</span> · ${esc(x.행위)}</span></div><span class="col" style="align-items:flex-end"><span class="amt ${x.증감 < 0 ? 'minus' : 'plus'}">${sgn(x.증감)}</span><span class="tiny mono mute">${fmt(x.잔액)}</span></span></div>`).join('')}</div><div class="acts"><button class="btn" onclick="this.closest('.modal').close()">닫기</button></div>`);
    } catch (e) { fail(e); }
  }));
});

/* 동시 접속 시험: 여러 요원이 한꺼번에 쓰는 상황을 흉내 (시트에는 아무것도 쓰지 않음) */
screen('admin/loadtest', { title: '동시 접속 시험', admin: true }, async ({ el }) => {
  el.innerHTML = `${header('동시 접속 시험', 'OPERATIONS / LOAD TEST')}
    <div class="panel col small" style="line-height:1.7">여러 요원이 <b>같은 순간</b>에 앱을 쓰는 상황을 흉내 냅니다.<br>
      · 조회: 요원들의 내 기록을 한꺼번에 불러옴(실제 조회와 같은 부담)<br>
      · 처리: 결제·뽑기처럼 <b>한 줄로 서는 처리</b>를 흉내(시트에는 아무것도 쓰지 않음, 한 건 0.4초로 계산)<br>
      <span class="sub">한 기기에서 보내므로 실제(각자 다른 휴대폰)보다 조금 느리게 나올 수 있어요.</span></div>
    <div class="panel col"><div class="between"><span>조회 동시 요청</span><input class="inp" data-r type="number" value="20" min="0" max="40" style="width:90px"></div>
      <div class="between"><span>처리 동시 요청</span><input class="inp" data-w type="number" value="8" min="0" max="20" style="width:90px"></div>
      <button class="btn full" data-go>시험 시작</button></div>
    <div data-out></div>`;
  $('[data-go]', el).onclick = async () => {
    const nr = Math.min(40, Number($('[data-r]', el).value) || 0), nw = Math.min(20, Number($('[data-w]', el).value) || 0);
    const out = $('[data-out]', el); const btn = $('[data-go]', el); btn.disabled = true;
    out.innerHTML = '<div class="panel">보내는 중… (최대 30초)</div>';
    const ms = S.boot.멤버;
    const one = async (kind, i) => {
      const t = performance.now();
      try {
        const r = kind === 'r'
          ? await call('ledger', { 요원번호: ms[i % ms.length].번호, 기간: '이번주' }, false)
          : await call('admin.loadtest', adminParams({}), true);
        return { kind, ok: true, ms: performance.now() - t, wait: r.줄기다림ms || 0 };
      } catch (e) { return { kind, ok: false, ms: performance.now() - t, err: e.message }; }
    };
    const t0 = performance.now();
    const res = await Promise.all([...Array(nr)].map((_, i) => one('r', i)).concat([...Array(nw)].map((_, i) => one('w', i))));
    const total = performance.now() - t0;
    const sec = (x) => (x / 1000).toFixed(1) + '초';
    const sum = (k, label) => {
      const xs = res.filter((x) => x.kind === k); if (!xs.length) return '';
      const ok = xs.filter((x) => x.ok), t = ok.map((x) => x.ms).sort((a, b) => a - b);
      const avg = t.length ? t.reduce((a, b) => a + b, 0) / t.length : 0;
      return `<div class="panel col"><b>${label} ${xs.length}건</b>
        <div class="between small"><span>성공</span><b>${ok.length} / ${xs.length}</b></div>
        ${t.length ? `<div class="between small"><span>가장 빠름 · 평균 · 가장 느림</span><b class="mono">${sec(t[0])} · ${sec(avg)} · ${sec(t[t.length - 1])}</b></div>` : ''}
        ${k === 'w' && ok.length ? `<div class="between small"><span>줄 서서 기다린 시간(가장 김)</span><b class="mono">${sec(Math.max(...ok.map((x) => x.wait)))}</b></div>` : ''}
        ${xs.filter((x) => !x.ok).slice(0, 3).map((x) => `<div class="tiny" style="color:var(--red)">${esc(x.err)}</div>`).join('')}</div>`;
    };
    out.innerHTML = sum('r', '조회') + sum('w', '처리') + `<div class="panel small sub">전체 ${sec(total)} · ${new Date().toLocaleTimeString('ko-KR')}</div>`;
    btn.disabled = false;
  };
});
