(() => {
const data=window.KANJI_DATA;
const $=id=>document.getElementById(id);
const query=$("query"),grid=$("grid"),detail=$("detail");
let favorites=new Set();
try {favorites=new Set(JSON.parse(localStorage.getItem("kanji-note-favorites")||"[]"));}catch{}
let onlySaved=false,selected=data[0].kanji,filtered=data;
const norm=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g,m=>String.fromCharCode(m.charCodeAt(0)-96)).replace(/[\s・（）：()*,]/g,"");
const index=data.map(d=>({d,search:norm([d.kanji,d.meaning,d.meaningAlt,d.on,d.kun,...d.words.flatMap(w=>[w.word,w.reading,w.meaning])].join(" "))}));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const highlight=(s,k)=>esc(s).split(k).join("<mark>"+k+"</mark>");
function persist(){try{localStorage.setItem("kanji-note-favorites",JSON.stringify([...favorites]));}catch{}}
function count(){ $("savedCount").textContent=favorites.size; $("savedToggle").classList.toggle("active",onlySaved);$("allToggle").classList.toggle("active",!onlySaved);$("savedToggle").setAttribute("aria-pressed",onlySaved);}
function renderList(){
 const q=norm(query.value);
 filtered=index.filter(({d,search})=>(!onlySaved||favorites.has(d.kanji))&&(!q||search.includes(q))).map(x=>x.d);
 if(q)filtered.sort((a,b)=>(b.kanji===q)-(a.kanji===q));
 if(!filtered.some(d=>d.kanji===selected))selected=filtered[0]?.kanji??null;
 $("indexTitle").textContent=onlySaved?"즐겨찾기":"3급 한자 목록";
 $("resultCount").textContent=filtered.length+"자";$("empty").hidden=filtered.length!==0;$("clear").hidden=!query.value;
 grid.innerHTML=filtered.map(d=>'<button type="button" class="tile'+(d.kanji===selected?' selected':'')+'" data-k="'+d.kanji+'" aria-label="'+esc(d.kanji+' '+d.meaning)+'" aria-pressed="'+(d.kanji===selected)+'"><span lang="ja">'+d.kanji+'</span>'+(favorites.has(d.kanji)?'<span class="star" aria-hidden="true">★</span>':'')+'</button>').join("");
 count();renderDetail();
}
function renderDetail(){
 const d=data.find(x=>x.kanji===selected);
 if(!d){detail.innerHTML='<div class="empty"><h2>표시할 한자가 없어요</h2><p>검색어를 바꾸거나 즐겨찾기 필터를 해제해 주세요.</p></div>';return;}
 const pos=filtered.findIndex(x=>x.kanji===selected);
 const fav=favorites.has(d.kanji);
 detail.innerHTML='<div class="character-header"><div class="character" lang="ja">'+d.kanji+'</div><div class="identity"><span class="muted">3급 · '+esc(d.strokes)+'</span><h2>'+esc(d.meaning)+'</h2><p class="alt">'+esc(d.meaningAlt)+'</p><div class="reading"><b>음독</b><span lang="ja">'+esc(d.on||"—")+'</span><b>훈독</b><span lang="ja">'+esc(d.kun||"—")+'</span></div></div><button class="button favorite'+(fav?' active':'')+'" id="fav" aria-label="'+(fav?'즐겨찾기 해제':'즐겨찾기 추가')+'" aria-pressed="'+fav+'">'+(fav?'★':'☆')+'</button></div><h3>주요 단어 <span>3개</span></h3><div class="words"><div class="word-row header"><span>단어</span><span>읽는 법</span><span>뜻</span></div>'+d.words.map(w=>'<div class="word-row"><div class="jp" lang="ja">'+highlight(w.word,d.kanji)+'</div><div class="kana" lang="ja">'+esc(w.reading)+'</div><div class="meaning">'+esc(w.meaning)+'</div></div>').join("")+'</div><h3>예문</h3><div class="example"><p class="jp" lang="ja">'+highlight(d.example,d.kanji)+'</p><p class="ko">'+esc(d.translation)+'</p></div><div class="nav"><button class="button" id="prev" '+(pos<=0?'disabled':'')+'>이전 한자</button><span class="muted">'+(pos+1)+' / '+filtered.length+'</span><button class="button" id="next" '+(pos>=filtered.length-1?'disabled':'')+'>다음 한자</button></div><p class="detail-note">* 표시는 상용한자표 외의 독음입니다. 일부 단어는 드문 표현·전문 용어입니다.</p>';
 $("fav").onclick=()=>{if(favorites.has(d.kanji))favorites.delete(d.kanji);else favorites.add(d.kanji);persist();renderList();};
 $("prev").onclick=()=>choose(filtered[pos-1]?.kanji);
 $("next").onclick=()=>choose(filtered[pos+1]?.kanji);
}
function choose(k){if(!k)return;selected=k;renderList();if(window.matchMedia("(max-width:760px)").matches)detail.scrollIntoView({block:"start",behavior:"smooth"});else grid.querySelector(".selected")?.scrollIntoView({block:"nearest",inline:"nearest"});}
grid.addEventListener("click",e=>{const t=e.target.closest("[data-k]");if(t)choose(t.dataset.k)});
query.addEventListener("input",renderList);
$("searchForm").addEventListener("submit",e=>{e.preventDefault();renderList();query.blur();});
$("clear").onclick=()=>{query.value="";renderList();query.focus();};
$("savedToggle").onclick=()=>{onlySaved=!onlySaved;renderList();};
$("allToggle").onclick=()=>{onlySaved=false;query.value="";renderList();};
document.querySelector(".brand").onclick=e=>{e.preventDefault();query.value="";onlySaved=false;selected=data[0].kanji;renderList();};
renderList();
})();
