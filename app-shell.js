'use strict';

// Presentation and navigation for the approved v11 design. Existing data stores stay intact.
const shellIcons = {
  discover:'<path d="m3 10 9-7 9 7v11H3z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  chats:'<path d="M21 11a9 8 0 0 1-9 8H7l-5 3 2-6a8 8 0 1 1 17-5Z"/>',
  headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="2" y="12" width="5" height="9" rx="2"/><rect x="17" y="12" width="5" height="9" rx="2"/>',
  mine:'<circle cx="12" cy="7" r="4"/><path d="M4 22v-2a8 7 0 0 1 16 0v2Z"/>',
  swap:'<path d="M3 7h18l-4-4M21 17H3l4 4M21 7l-4 4M3 17l4-4"/>',
  plus:'<path d="M12 3v18M3 12h18"/>',
  back:'<path d="m10 4-8 8 8 8M2 12h20"/>',
  arrow:'<path d="m9 5 7 7-7 7"/>',
  settings:'<path d="m9 2-1 3-3 1-3 4 2 3v4l4 2 2 3h4l2-3 4-2v-4l2-3-3-4-3-1-1-3Z"/><circle cx="12" cy="12" r="3.5"/>',
  document:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8M8 12h8M8 17h5"/>',
  calendar:'<rect x="3" y="5" width="18" height="17" rx="2"/><path d="M7 2v6M17 2v6m-9 7 3 3 5-6"/>',
  character:'<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="10" r="2"/><path d="M4 17c0-5 8-5 8 0m3-8h4m-4 5h4"/>',
  review:'<path d="M3 3h18v15h-7l-5 4v-4H3Z"/><path d="m12 6 1.5 3 3.5.5-2.5 2.5.5 3.5-3-1.5-3 1.5.5-3.5L7 9.5l3.5-.5Z"/>',
  saved:'<path d="m12 2 3.1 6.1 6.9 1-5 4.9 1.2 6.9-6.2-3.2-6.2 3.2L7 14 2 9.1l6.9-1Z"/>',
  history:'<path d="M6 2c-5 0-4 8-2 12l4-1c3-6 3-11-2-11Zm-2 14 4-1 1 5c-1 3-5 3-5 0Zm14-8c5 0 4 8 2 12l-4-1c-3-6-3-11 2-11Zm2 14-4-1"/>',
  store:'<path d="M3 9V5l3-3h12l3 3v4c-1 4-5 4-6 1-2 3-5 3-7 0-1 3-5 3-5-1Zm1 4v9h16v-9"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
  pen:'<path d="m3 16 13-13 5 5L8 21H3Zm10-10 5 5M3 16l5 5"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 7 7M10 6v8M6 10h8"/>',
};
function shellIcon(name){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${shellIcons[name]||shellIcons.document}</svg>`}
function interfaceState(){return appSettings.interface||(appSettings.interface={role:'client',mode:'preference',seen:{}})}
function dot(active){return `<i class="notification-dot" ${active?'':'hidden'} aria-hidden="true"></i>`}
function shellAvatar(id){
  const art={
    w1:'<path fill="#2e6448" d="M0 0h60v60H0z"/><path fill="#e6bf67" d="m21 16 9-9 9 9v31H21z"/><path fill="#f5e9be" d="M25 22h10v17H25z"/><path fill="#bf694a" d="m37 60 23-23v23z"/>',
    w2:'<path fill="#39654a" d="M0 0h60v60H0z"/><path fill="#f7f1da" d="M2 39c19 4 15-29 34-24 16 5 7 33-7 35-13 2-20-1-27-11Z"/><path fill="#e8ba59" d="m40 21 18 6-18 4Z"/><circle cx="35" cy="22" r="2" fill="#272c28"/>',
    w3:'<path fill="#e7d8ae" d="M0 0h60v60H0z"/><path fill="#37634a" d="M10 50C7 22 31 22 48 10c3 23-11 33-38 40Z"/><path fill="#e7b751" d="M17 35C-1 18 5 5 14 0c3 11 13 17 3 35Z"/><path fill="#bd6544" d="M14 60c10-19 37-17 46-8v8Z"/>',
    w7:'<path fill="#739eb1" d="M0 0h60v60H0z"/><g fill="#f7e6bc"><circle cx="30" cy="22" r="10"/><circle cx="30" cy="43" r="16"/></g><path stroke="#dfc89a" d="M30 4v10"/>',
    me:'<path fill="#e9be59" d="M0 0h60v60H0z"/><path fill="#335f49" d="M30 0h30v60H0V30h30Z"/><path fill="#f6f0da" d="M30 30h30L30 60Z"/><circle cx="44" cy="41" r="8" fill="#bc6045"/>'
  };
  const key=id===meId?'me':String(id||'').replace('member-','');
  return `<span class="shell-avatar"><svg viewBox="0 0 60 60" aria-hidden="true">${art[key]||'<circle cx="30" cy="30" r="28" fill="#fff" stroke="#444" stroke-width="2"/><circle cx="30" cy="30" r="13" fill="#444"/>'}</svg></span>`;
}
function myOffers(){return writers.filter(w=>w.ownerId===meId&&!w.deletedAt)}
function roleOrders(){return requests.filter(r=>interfaceState().role==='writer'?writers.find(w=>w.id===r.writerId)?.ownerId===meId:r.clientId===meId)}
function orderSignature(){return JSON.stringify(roleOrders().filter(r=>!r.completedAt&&!r.failedAt).map(r=>[r.id,!!r.acceptedAt,!!r.deliveredAt]))}
function pendingOrders(){const s=orderSignature();return s!=='[]'&&interfaceState().seen?.[interfaceState().role+':orders']!==s}
function sectionSignature(section){
  if(section==='reviews')return JSON.stringify(cooperationReviews.filter(r=>r.targetId===meId).map(r=>r.id||[r.orderId,r.role]));
  if(section==='demands')return JSON.stringify(demands.filter(d=>d.mine&&!d.deletedAt).flatMap(d=>(d.proposals||[]).map(p=>[d.id,p.writerId,p.updatedAt||p.createdAt])));
  if(section==='published')return JSON.stringify(offerComments.filter(c=>myOffers().some(w=>w.id===c.offerId)&&c.authorId!==meId).map(c=>c.id));
  return '[]';
}
function pendingSection(section){
  if(['orders','incoming'].includes(section))return pendingOrders();
  const signature=sectionSignature(section);
  return signature!=='[]'&&interfaceState().seen?.[section]!==signature;
}
function threadUnread(t){const seen=interfaceState().seen?.['chat:'+t.id]||0;return t.messages.some(m=>m.sender!==t.role&&new Date(m.at).getTime()>seen)}
function unseenChats(){return conversations.some(threadUnread)}
function offerReviews(w){return [...reviewList(w),...cooperationReviews.filter(r=>r.role==='client'&&r.targetId===w.ownerId&&requests.find(o=>o.id===r.orderId)?.writerId===w.id)]}
function completionLabel(w){
  const s=writerStats(w.ownerId);
  if(s.ended)return Math.round(s.finished/s.ended*100)+'%';
  // Demonstration rates are separate from real local-order statistics.
  return w.demo?({w1:'98%',w2:'100%',w3:'96%',w7:'100%'}[w.id]||'—'):'—';
}
function completionMeta(w){return `完稿率 ${completionLabel(w)} · ${offerReviews(w).length} 条评价`}
function offerHeading(w){return `<div class="offer-publisher"><button data-member="${esc(w.ownerId)}" aria-label="查看${esc(ownerOf(w).name)}的个人主页">${shellAvatar(w.ownerId)}<span>${esc(ownerOf(w).name)}</span></button></div>`}

const shellRecommendTokens=recommendTokens;
recommendTokens=function(w){return shellRecommendTokens({...w,description:[writerDescription(w),offerTitle(w),...(w.genre||[]),...(w.style||[])].join(' ')})};
const shellSortedWriters=sortedWriters;
sortedWriters=function(){
  let list=shellSortedWriters().filter(w=>w.ownerId!==meId);
  const sort=$('#sort').value;
  if(sort==='newest')return list.sort((a,b)=>(new Date(b.createdAt||0)-new Date(a.createdAt||0))||b.joined-a.joined||a.id.localeCompare(b.id));
  if(sort==='comprehensive'){
    const rank=new Map(recommendedWriters().map((w,i)=>[w.id,i]));
    if(!browsingHistory.length&&!saved.size&&!requests.length){
      ['w1','w7','w2','w3','w4','w5','w6'].forEach((id,i)=>rank.set(id,i));
    }
    const terms=$('#search').value.trim().split(/\s+/).filter(Boolean);
    list.sort((a,b)=>searchScore(b,terms)-searchScore(a,terms)||(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity));
  }
  return list;
};
const roleSearchStates={};
const browseControlIds=['search','service-filter','genre-filter','style-filter','available','sort','search-scope','pricing-scope','price-min','price-max','delivery'];
function saveRoleSearch(){roleSearchStates[interfaceState().role]=Object.fromEntries(browseControlIds.map(id=>[id,$('#'+id).type==='checkbox'?$('#'+id).checked:$('#'+id).value]))}
function restoreRoleSearch(){
  const values=roleSearchStates[interfaceState().role]||{search:'','service-filter':'','genre-filter':'','style-filter':'',available:false,sort:'comprehensive','search-scope':'all','pricing-scope':'all','price-min':'','price-max':'',delivery:'0'};
  for(const [id,value] of Object.entries(values)){const input=$('#'+id);if(input.type==='checkbox')input.checked=value;else input.value=value}
  interfaceState().mode=$('#sort').value==='newest'?'latest':'preference';
}
function publicDemands(){return demands.filter(d=>!d.deletedAt&&d.ownerId!==meId&&!d.mine)}
function sortedBrowseDemands(){
  const terms=normaliseSearch($('#search').value).split(/\s+/).filter(Boolean),low=$('#price-min').value,high=$('#price-max').value,sort=$('#sort').value;
  if(low!==''&&high!==''&&+low>+high)return [];
  let list=publicDemands().filter(d=>{
    const text=normaliseSearch([d.title,d.author,member(d.ownerId)?.name,d.description].join(' '));
    const realBudget=!d.id.startsWith('d-seed-');
    return terms.every(t=>text.includes(t))&&(!$('#available').checked||!d.resolvedAt)&&(low===''||(realBudget&&(d.budgetMax||d.budgetMin||0)>=+low))&&(high===''||(realBudget&&(d.budgetMin||d.budgetMax)!=null&&(d.budgetMin||d.budgetMax)<=+high));
  });
  if(sort==='newest')return list.sort((a,b)=>new Date(b.publishedAt)-new Date(a.publishedAt));
  if(sort.startsWith('price-'))return list.sort((a,b)=>{const x=a.id.startsWith('d-seed-')?null:a.budgetMin||a.budgetMax,y=b.id.startsWith('d-seed-')?null:b.budgetMin||b.budgetMax;if(!x)return y?1:0;if(!y)return -1;return sort==='price-asc'?x-y:y-x});
  const interest=new Set(myOffers().flatMap(w=>[...recommendTokens(w)]));
  for(const d of publicDemands().filter(d=>(interfaceState().savedDemands||[]).includes(d.id)||(interfaceState().demandHistory||[]).some(h=>h.id===d.id)))for(const token of recommendTokens({description:d.description}))interest.add(token);
  const score=d=>[...recommendTokens({description:d.description+' '+d.title})].filter(t=>interest.has(t)).length;
  return list.sort((a,b)=>score(b)-score(a));
}
const shellRenderFeed=renderFeed;
renderFeed=function(){
  const writer=interfaceState().role==='writer';discoveryKind=writer?'demands':'writers';shellRenderFeed();
  const items=writer?sortedDemands().filter(d=>d.ownerId!==meId&&!d.mine):recommendedWriters().filter(w=>w.ownerId!==meId);
  $('#feed').innerHTML=items.map(writer?demandCard:cardHtml).join('')||'<div class="empty"><p>暂时没有可展示的'+(writer?'单主需求':'文手橱窗')+'。</p></div>';
  $('#feed-caption').textContent=writer?'寻找适合自己的单主需求。':'从作品中找到合拍的文手。';
  $('.feed-section .section-top h2').textContent=writer?'单主需求':'文手橱窗';
};
function firstParagraph(text){return String(text||'').trim().split(/\r?\n\s*\r?\n|\r?\n/).map(p=>p.trim()).find(Boolean)||''}
function listingCard({id,kind,ownerId,name,title,text,meta,amount,inactive}){
  const route=kind==='demand'?'data-demand':'data-profile';
  return `<article class="listing-card writer-card ${kind==='demand'?'demand-card':''}" ${kind==='demand'?'data-demand-card':'data-writer-id'}="${esc(id)}"><div class="offer-publisher"><button data-member="${esc(ownerId)}" aria-label="查看${esc(name)}的个人主页">${shellAvatar(ownerId)}<span>${esc(name)}</span></button></div><p class="offer-summary-stats">${esc(meta)}</p><h3 class="offer-card-title"><button ${route}="${esc(id)}">${esc(title)}</button></h3><button class="offer-preview" ${route}="${esc(id)}" aria-label="查看${esc(title)}详情"><p>${esc(firstParagraph(text)||'进入详情查看完整材料。')}</p></button><div class="offer-card-bottom"><div class="price">${amount}</div><button class="btn" ${route}="${esc(id)}">详情</button></div>${inactive?`<span class="offer-unavailable">${esc(inactive)}</span>`:''}</article>`;
}
function budgetPriceLabel(d){
  if(d.id.startsWith('d-seed-'))return '¥xx<small>/ 总预算</small>';
  const low=d.budgetMin,high=d.budgetMax;
  return low&&high?`¥${esc(low)}–${esc(high)}<small>/ 总预算</small>`:high?`¥${esc(high)} 以内<small>/ 总预算</small>`:low?`¥${esc(low)} 起<small>/ 总预算</small>`:'<span class="ask-price">预算可商议</span>';
}
function offerPriceLabel(w){
  const first=w.priceRows?.[0];
  if(!w.demo&&!w.price&&first?.price)return `${esc(first.price)}${first.unit?`<small>/ ${esc(first.unit)}</small>`:''}`;
  return priceLabel(w);
}
cardHtml=function(w){return listingCard({id:w.id,kind:'writer',ownerId:w.ownerId,name:ownerOf(w).name,title:offerTitle(w),text:w.samples?.[0]?.text||w.description,meta:completionMeta(w),amount:offerPriceLabel(w),inactive:w.available?'':'暂停接单'})};
demandCard=function(d){return listingCard({id:d.id,kind:'demand',ownerId:d.ownerId,name:member(d.ownerId)?.name||d.author,title:d.title,text:d.description,meta:`单主需求 · ${(d.proposals||[]).length} 条推荐`,amount:budgetPriceLabel(d),inactive:d.resolvedAt?'已结':''})};

function parsePriceTable(text){return String(text||'').split(/\r?\n/).map(line=>line.split(/[|｜]/).map(s=>s.trim())).filter(parts=>parts[0]).map(([item,price='',unit='',note=''])=>({item,price,unit,note}))}
function priceTableHtml(w){
  const rows=Array.isArray(w.priceRows)&&w.priceRows.length?w.priceRows:[{item:w.service||'基础约稿',price:w.demo?'¥xx':w.price?'¥'+w.price:'面议',unit:w.priceUnit||'千字',note:''}];
  return `<section class="detail-price-table"><h3>价格表</h3><table><thead><tr><th scope="col">项目</th><th scope="col">价格</th><th scope="col">说明</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.item)}</td><td>${esc(r.price||'面议')}${r.unit?`<small> / ${esc(r.unit)}</small>`:''}</td><td>${esc(r.note||'—')}</td></tr>`).join('')}</tbody></table></section>`;
}
function budgetTableHtml(d){return `<section class="detail-price-table"><h3>预算表</h3><table><thead><tr><th scope="col">项目</th><th scope="col">预算</th><th scope="col">说明</th></tr></thead><tbody><tr><td>本次需求</td><td>${budgetPriceLabel(d)}</td><td>${d.words?esc(d.words)+'字左右':'篇幅可商议'}${d.deadline?' · '+esc(d.deadline)+'前':''}</td></tr></tbody></table></section>`}
const shellDemandDetail=demandDetail;
demandDetail=function(id){
  shellDemandDetail(id);const d=demands.find(d=>d.id===id);if(!d||d.deletedAt)return;
  if(!d.mine&&appSettings.recordBrowsing){interfaceState().demandHistory=[{id:d.id,at:iso(Date.now())},...(interfaceState().demandHistory||[]).filter(h=>h.id!==d.id)].slice(0,40);persist()}
  const heading=$('#modal-body .demand-detail-heading');
  if(heading)heading.outerHTML=`<div class="offer-publisher"><button data-member="${esc(d.ownerId)}">${shellAvatar(d.ownerId)}<span>${esc(member(d.ownerId)?.name||d.author)}</span></button></div>`;
  $('#modal-body > button[data-member]')?.remove();
  $('#modal-body .demand-full')?.insertAdjacentHTML('afterend',budgetTableHtml(d)+`<button class="text-btn" data-save-demand="${esc(d.id)}" aria-pressed="${(interfaceState().savedDemands||[]).includes(d.id)}">${(interfaceState().savedDemands||[]).includes(d.id)?'已收藏需求':'收藏需求'}</button>`);
};
const shellMemberPage=memberPage;
memberPage=function(id){
  if(id===meId){shellMemberPage(id);return}
  const p=member(id);if(!p)return;const writer=interfaceState().role==='writer';
  const items=writer?publicDemands().filter(d=>d.ownerId===id):writers.filter(w=>w.ownerId===id&&!w.deletedAt);
  openModal('个人主页',`<div class="offer-publisher">${shellAvatar(id)}<span>${esc(p.name)}</span></div><p class="detail-description">${esc(p.bio||'')}</p><h2>${writer?'单主需求':'业务橱窗'}</h2><div class="member-offers">${items.map(writer?demandCard:cardHtml).join('')||'<p class="subtle">暂时没有公开内容。</p>'}</div>${cooperationHtml(id)}`);
};

const shellOfferForm=offerForm;
offerForm=function(id=null){
  shellOfferForm(id);const form=$('#offer-form');if(!form)return;
  const w=writers.find(w=>w.id===id&&w.ownerId===meId);
  form.querySelector('.form-grid').insertAdjacentHTML('beforeend',`<label class="field wide">价格表（选填）<textarea name="priceTable" maxlength="6000" placeholder="每行一项：项目｜价格｜单位｜说明，例如：短篇｜¥xx｜千字｜具体篇幅先沟通">${esc((w?.priceRows||[]).map(r=>[r.item,r.price,r.unit,r.note].join('｜')).join('\n'))}</textarea><small>留空时使用起价和计价单位生成基础价格表。</small></label>`);
};

function demoImage(w,index){return w.demo?`assets/samples/${w.id}-${index}.webp`:null}
const textImageUrls=new Map();
function textAsImage(w,index){
  const item=w.samples?.[index];if(!item)return null;
  if(demoImage(w,index))return demoImage(w,index);
  const key=w.id+':'+index+':'+item.text;
  if(textImageUrls.has(key))return textImageUrls.get(key);
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const width=960,padding=70,font=29,lineHeight=51,lines=[];
  ctx.font=`${font}px "PingFang SC",sans-serif`;
  for(const paragraph of item.text.split('\n')){
    let row='';for(const ch of paragraph){if(ctx.measureText(row+ch).width>width-2*padding){lines.push(row);row=ch}else row+=ch}lines.push(row);lines.push('');
  }
  canvas.width=width;canvas.height=Math.max(600,150+lines.length*lineHeight);
  ctx.fillStyle='#faf8f1';ctx.fillRect(0,0,width,canvas.height);ctx.fillStyle='#444';ctx.font=`${font}px "PingFang SC",sans-serif`;
  lines.forEach((line,i)=>ctx.fillText(line,padding,90+i*lineHeight));
  const url=canvas.toDataURL('image/png');textImageUrls.set(key,url);return url;
}
function offerImages(w){
  const uploaded=(w.images||[]).map(im=>({url:imageUrls.get(im.id),name:im.name})).filter(im=>im.url);
  return [...uploaded,...(w.samples||[]).map((s,i)=>({url:textAsImage(w,i),name:'例文图片 '+(i+1)}))];
}
function showOriginal(url,name){
  openModal('查看原图',`<p class="viewer-hint">点击图片放大或缩小</p><div class="image-viewer"><img data-zoom-image src="${esc(url)}" alt="${esc(name)}"></div>`);
}
profile=function(id,sample=0){
  const w=writers.find(w=>w.id===id);if(!w)return;if(w.deletedAt){removedContent('writer',w);return}
  if(view==='search')rememberSearch();recordBrowse(id);profileId=id;metrics.profileViews++;
  const images=offerImages(w);
  openModal('橱窗详情',`<article class="offer-detail">${offerHeading(w)}<h2>${esc(offerTitle(w))}</h2><div class="detail-price">${offerPriceLabel(w)}</div><p class="detail-metrics">${completionMeta(w)}</p>${!w.demo&&w.description?`<p class="detail-description">${esc(w.description)}</p>`:''}<div class="detail-images">${images.length?images.map((im,i)=>`<p class="image-counter">例文图片 ${i+1}/${images.length}</p><button class="long-image-button" data-long-image="${i}" data-offer-image="${esc(id)}" aria-label="查看例文原图 ${i+1}"><img src="${esc(im.url)}" alt="${esc(im.name)}" ${i?'loading="lazy"':''}><span class="zoom-icon">${shellIcon('zoom')}</span></button>`).join(''):'<p class="subtle">尚未上传例文图片。</p>'}</div>${w.samples?.length?`<details class="detail-text"><summary>文字材料</summary><div class="detail-long-text">${w.samples.map(s=>`<p>${esc(s.text)}</p>`).join('')}</div></details>`:''}${priceTableHtml(w)}<button class="detail-review-link" data-offer-reviews="${esc(id)}">${shellIcon('review')}<span>合作评价 ${offerReviews(w).length} 条</span><span>查看评价 ›</span></button><details class="offer-terms"><summary>接稿说明</summary><p>${esc(w.description||w.scope||'具体内容可先沟通。')}</p><p>${esc(w.limits||'')}</p><p>参考工期：${timeLabel(w)} · ${esc(w.availabilityNote||'档期先沟通')}</p></details><div class="detail-extra-actions"><button class="text-btn" data-member="${esc(w.ownerId)}">个人主页</button><button class="text-btn" data-offer-comments="${esc(id)}">橱窗留言 ${offerComments.filter(c=>c.offerId===id).length} 条</button><button class="text-btn" data-request="${esc(id)}" ${w.available?'':'disabled'}>填写约稿需求</button>${w.ownerId===meId?`<button class="text-btn" data-edit-offer="${esc(id)}">编辑橱窗</button><button class="text-btn" data-toggle-offer="${esc(id)}">${w.available?'暂停接单':'恢复接单'}</button>`:''}</div><p class="local-note">示例内容与评价用于试用，价格为占位。资料仅保存在当前浏览器。</p><div class="detail-action-bar"><button class="save-action" data-detail-save="${esc(id)}" aria-pressed="${saved.has(id)}">${shellIcon('saved')}收藏</button><button class="consult-button" data-chat-writer="${esc(id)}" data-chat-demand="${esc(profileDemandContext||'')}">咨询</button></div></article>`);
  if(sample>0)$('#modal-body .detail-images')?.scrollIntoView();
  updateShell();
};
function showOfferReviews(id){
  const w=writers.find(w=>w.id===id);if(!w)return;
  openModal('合作评价',`<h2>${esc(offerTitle(w))}的评价</h2><p class="subtle">${offerReviews(w).length} 条 · 完稿率 ${completionLabel(w)}</p>${offerReviews(w).map(r=>`<article class="review-entry"><span class="subtle">${esc(r.author||member(r.authorId)?.name||'合作方')} · ${esc(r.source||'本机订单评价')}</span><p>${esc(r.text||'')}</p><div class="tags">${(r.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div></article>`).join('')||'<p class="subtle">还没有合作评价。</p>'}<p class="local-note">示例评价及示例完稿率用于展示；自建橱窗的完稿率根据本机已结束订单计算，无记录时显示“—”。</p>`);
}

const shellOpenModal=openModal,shellCloseModal=closeModal;
function updateModalControls(){
  $('#back-modal').innerHTML=shellIcon('back');$('#back-modal').setAttribute('aria-label','返回');
  $('#modal').classList.toggle('has-detail-actions',!!$('#modal-body .detail-action-bar'));
}
openModal=function(kicker,content){shellOpenModal(kicker,content);updateModalControls()};
closeModal=function(force=false){shellCloseModal(force);updateModalControls();updateShell();refreshChatGroup()};
$('#back-modal').onclick=()=>closeModal();$('#close-modal').onclick=()=>exitModal();

const shellRenderMine=renderMine;
const sectionTitles={characters:'人设卡',orders:'我的约稿',incoming:'收到的委托',history:'足迹',saved:'收藏',reviews:'合作评价',published:'我的橱窗',demands:'我的需求',applications:'我的应征',purchases:'购买记录'};
function shellMenu(section,label,icon,unread=false){return `<button data-shell-section="${section}" ${unread?'aria-label="'+label+'，有待处理通知"':''}><span class="menu-icon">${shellIcon(icon)}${dot(unread)}</span><span>${label}</span></button>`}
function statButton(section,count,label){return `<button data-shell-section="${section}"><strong>${count}</strong><span>${label}</span></button>`}
function renderMineHome(){
  const role=interfaceState().role,p=myMember(),owned=myOffers(),orders=roleOrders(),ongoing=orders.filter(r=>!r.completedAt&&!r.failedAt);
  const menus=role==='writer'?[['published','我的橱窗','store'],['incoming','收到的委托','mail'],['applications','我的应征','pen']]:[['demands','我的需求','document'],['orders','我的约稿','calendar'],['characters','人设卡','character']];
  const stats=role==='writer'?[['published',owned.length,'业务橱窗'],['incoming',ongoing.length,'进行中委托'],['incoming',orders.filter(r=>r.completedAt).length,'完成合作']]:[['demands',demands.filter(d=>d.mine&&!d.deletedAt).length,'我的需求'],['orders',ongoing.length,'进行中约稿'],['saved',saved.size,'收藏橱窗']];
  $('#mine-shell').innerHTML=`<section class="mine-account">${shellAvatar(meId)}<div><h1>${esc(p?.name||'未登录')}</h1><span class="role-label">${role==='writer'?'文手':'单主'}</span></div><button class="edit-profile" data-shell-identity>${p?.name?'编辑资料':'体验登录'}</button></section><div class="shell-stats">${stats.map(s=>statButton(...s)).join('')}</div><nav class="mine-menu" aria-label="个人功能">${[...menus,['reviews','合作评价','review'],['saved','收藏','saved'],['history','足迹','history']].map(([key,label,icon])=>shellMenu(key,label,icon,pendingSection(key))).join('')}</nav><section class="mine-recent"><h2>${role==='writer'?'待处理委托':'进行中的约稿'}</h2>${ongoing.length?ongoing.slice(0,3).map(r=>`<button class="recent-row" data-shell-section="${role==='writer'?'incoming':'orders'}">${shellIcon('document')}<span>${esc(r.title)}</span><small>${r.acceptedAt?'进行中':'待确认'}</small>${shellIcon('arrow')}</button>`).join(''):'<p class="subtle">暂时没有进行中的'+(role==='writer'?'委托':'约稿')+'。</p>'}</section>`;
}
renderMine=function(){
  const home=mineSection==='profile';
  $('#mine-shell').classList.toggle('hidden',!home);$('#mine-subheading').classList.toggle('hidden',home);
  if(home){$('#mine-content').classList.add('hidden');$('#requests-view').classList.add('hidden');renderMineHome();return}
  $('#mine-subheading').innerHTML=`<button class="icon-button" data-mine-home aria-label="返回我的">${shellIcon('back')}</button><h1>${sectionTitles[mineSection]||'我的记录'}</h1>`;
  if(interfaceState().role==='writer'&&['saved','history'].includes(mineSection)){
    $('#requests-view').classList.add('hidden');$('#mine-content').classList.remove('hidden');
    const ids=mineSection==='saved'?(interfaceState().savedDemands||[]):(interfaceState().demandHistory||[]).map(h=>h.id);
    const items=ids.map(id=>publicDemands().find(d=>d.id===id)).filter(Boolean);
    $('#mine-content').innerHTML=items.length?'<div class="card-grid">'+items.map(demandCard).join('')+'</div>':'<div class="empty"><p>还没有'+(mineSection==='saved'?'收藏的单主需求':'浏览过的单主需求')+'。</p></div>';return;
  }
  if(mineSection==='incoming'){
    $('#requests-view').classList.remove('hidden');$('#mine-content').classList.add('hidden');renderRequests();
    for(const card of $('#request-list').children){const id=card.dataset.orderId;if(id&&!roleOrders().some(r=>r.id===id))card.remove()}
    if(!$('#request-list').children.length)$('#request-list').innerHTML='<div class="empty"><p>还没有收到委托。</p></div>';
  }else shellRenderMine();
};
function openMineSection(section){
  if(section==='chats'){setView('chats');return}if(section==='settings'){setView('settings');return}
  mineSection=section;interfaceState().seen||={};interfaceState().seen[section]=sectionSignature(section);
  if(['orders','incoming'].includes(section))interfaceState().seen[interfaceState().role+':orders']=orderSignature();
  persist();
  setView('mine');
}

const shellRenderRequests=renderRequests;
renderRequests=function(){
  shellRenderRequests();
  const eligible=mineSection==='incoming'?requests.filter(r=>writers.find(w=>w.id===r.writerId)?.ownerId===meId):requests.filter(r=>r.clientId===meId);
  for(const card of $('#request-list').querySelectorAll('[data-order-id]'))if(!eligible.some(r=>r.id===card.dataset.orderId))card.remove();
  if(!eligible.length)$('#request-list').innerHTML='<div class="empty"><p>还没有'+(mineSection==='incoming'?'收到委托':'约稿记录')+'。</p></div>';
};

const shellRenderSettings=renderSettings;
renderSettings=function(){
  shellRenderSettings();
  $('#settings-content').insertAdjacentHTML('beforeend','<section class="settings-card"><h2>试用与数据</h2><p>资料、图片与消息保存在当前浏览器。</p><div class="form-actions"><button class="btn quiet" data-shell-feedback>试用反馈</button><button class="text-btn danger" data-shell-clear>清除本机试用数据</button></div></section>');
};

const chatCategories={consultation:'留言',companionship:'陪聊',ordinary:'聊天列表'};
function chatCategory(t){
  if(Object.hasOwn(chatCategories,t.category))return t.category;
  const w=writers.find(w=>w.id===t.writerId);
  return w?(/陪聊/.test([w.service,w.title].join(' '))?'companionship':'consultation'):'ordinary';
}
const shellConversationFor=conversationFor;
conversationFor=function(...args){const t=shellConversationFor(...args);if(t&&!Object.hasOwn(chatCategories,t.category)){t.category=chatCategory(t);persist()}return t};
function categoryThreads(category,query=''){
  const q=query.trim().toLowerCase();
  return [...conversations].filter(t=>chatCategory(t)===category&&[t.writerName,t.clientName,t.messages.at(-1)?.text].join(' ').toLowerCase().includes(q)).sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt));
}
function chatRows(list){return list.map(t=>`<button class="conversation-row" data-thread="${esc(t.id)}">${shellAvatar(writers.find(w=>w.id===t.writerId)?.ownerId)}<span class="conversation-text"><strong>${esc(t.role==='writer'?t.clientName:t.writerName)}</strong><small>${esc(t.messages.at(-1)?.text||'还没有消息')}</small></span><time>${new Date(t.updatedAt).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'})}</time>${dot(threadUnread(t))}</button>`).join('')}
function chatEmpty(query,label){return `<div class="empty"><h3>${query?'没有找到会话':'还没有'+label}</h3><p>${query?'试试另一个关键词。':'会话会显示在对应的分类中。'}</p></div>`}
function renderChats(){
  if(!$('#chat-groups'))return;
  const q=$('#chat-query')?.value.trim()||'',list=categoryThreads('ordinary',q);
  $('#chat-groups').innerHTML=['consultation','companionship'].map(category=>`<button data-chat-group="${category}"><span class="menu-icon">${shellIcon(category==='consultation'?'mail':'headphones')}${dot(categoryThreads(category).some(threadUnread))}</span><span>${chatCategories[category]}</span></button>`).join('');
  $('#chat-list').innerHTML=chatRows(list)||chatEmpty(q,'聊天');
}
function refreshChatGroup(){
  const host=$('[data-chat-group-list]');if(!host)return;const category=host.dataset.chatGroupList,q=$('[data-group-search]')?.value||'';
  host.innerHTML=chatRows(categoryThreads(category,q))||chatEmpty(q,chatCategories[category]);
}
function openChatGroup(category){
  if(!['consultation','companionship'].includes(category))return;
  openModal(chatCategories[category],`<label class="chat-search">${shellIcon('search')}<input type="search" data-group-search="${category}" placeholder="搜索${chatCategories[category]}会话" aria-label="搜索${chatCategories[category]}会话"></label><div data-chat-group-list="${category}"></div>`);refreshChatGroup();
}
const shellRenderChat=renderChat;
renderChat=function(id){
  const t=conversations.find(t=>t.id===id);if(!t)return;
  interfaceState().seen||={};interfaceState().seen['chat:'+id]=Date.now();persist();shellRenderChat(id);
  $('#modal-body .chat-heading').insertAdjacentHTML('afterend',`<label class="chat-category-control">会话分类<select data-thread-category="${esc(id)}" aria-label="会话分类">${Object.entries(chatCategories).map(([key,label])=>`<option value="${key}" ${chatCategory(t)===key?'selected':''}>${label}</option>`).join('')}</select></label>`);
  renderChats();updateShell();
};
const shellRender=render;
render=function(){
  shellRender();
  const badRange=$('#price-min').value!==''&&$('#price-max').value!==''&&+$('#price-min').value>+$('#price-max').value;
  if(interfaceState().role==='writer'){
    const list=sortedBrowseDemands();$('#cards').innerHTML=list.map(demandCard).join('');
    $('#empty').classList.toggle('hidden',list.length>0);$('#empty h3').textContent='暂时没有符合条件的单主需求';$('#empty p').textContent='可以减少筛选条件，或换一个关键词。';
    $('#result-count').textContent=list.length+' 个需求';searchNotice='';
    if(badRange)$('#search-hint').textContent='最低预算高于最高预算，请调整区间。';
  }
  $('#search-hint').classList.toggle('has-error',!!searchNotice||badRange);
  updateShell();if(view==='chats')renderChats();
};
const shellSetView=setView;
setView=function(v,back=false){
  shellSetView(v,back);$('#chats-view').classList.toggle('hidden',v!=='chats');
  if(v==='chats')renderChats();updateShell();
};
function updateShell(){
  const writer=interfaceState().role==='writer';document.body.dataset.browseRole=writer?'writer':'client';
  $('#search-view .discovery').setAttribute('aria-label',writer?'查找单主需求':'查找文手橱窗');
  $('#search').placeholder=writer?'搜索单主、需求或关键词':'搜索文手、业务或例文';$('#search').setAttribute('aria-label',$('#search').placeholder);
  for(const id of ['service-filter','genre-filter','style-filter','pricing-scope','delivery'])$('#'+id).closest('label').classList.toggle('hidden',writer);
  $('.primary-filters .check').lastChild.textContent=writer?'只看未结':'只看可约';
  $('.price-range legend').textContent=writer?'预算区间（元）':'价格区间（元）';
  $('#sort option[value="price-asc"]').textContent=writer?'预算从低到高':'价格从低到高';$('#sort option[value="price-desc"]').textContent=writer?'预算从高到低':'价格从高到低';
  $('#sort option[value="delivery"]').hidden=writer;$('#sort option[value="delivery"]').disabled=writer;
  for(const option of $('#search-scope').options){option.hidden=writer&&['sample','review'].includes(option.value);option.disabled=option.hidden}
  $('.filter-explanation').textContent=writer?'按需求文字和预算筛选。示例 ¥xx 不参与金额比较。':'业务、题材和风格由发布者填写。示例 ¥xx 不参与金额比较。';
  $('.hero h1').innerHTML=writer?'把擅长的文字，<span>交给需要它的人。</span>':'把想读的故事，<span>交给合拍的人。</span>';
  $('.hero>div>p').textContent=writer?'读一段需求，找到合适的创作机会。':'读一段例文，找到你的文手。';
  $('.hero-shortcuts').innerHTML=`<button class="btn" data-view="search">${writer?'找需求':'找文手'} ${shellIcon('arrow')}</button><button class="btn quiet" data-publish-kind="${writer?'writer':'demand'}">${writer?'发布业务橱窗':'发布约稿需求'}</button>`;
  const active=['login','settings'].includes(view)?'mine':view;
  for(const b of document.querySelectorAll('header .nav')){b.classList.toggle('active',b.dataset.view===active);b.setAttribute('aria-current',b.dataset.view===active?'page':'false');const d=b.querySelector('.notification-dot');if(d)d.hidden=!unseenChats()}
  $('#shell-mode').classList.toggle('hidden',view!=='search');$('#shell-role').classList.toggle('hidden',view!=='mine');
  $('#shell-mode').innerHTML=shellIcon('swap')+(interfaceState().mode==='latest'?'偏好':'最新');
  $('#shell-mode').setAttribute('aria-label',interfaceState().mode==='latest'?'当前最新，切换到偏好推荐':'当前偏好，切换到最新发布');
  $('#shell-role').innerHTML=shellIcon('swap')+(interfaceState().role==='writer'?'单主':'文手');
  $('#shell-role').setAttribute('aria-label',interfaceState().role==='writer'?'切换为单主':'切换为文手');
  $('#shell-title').textContent=view==='chats'?'私聊':view==='discover'?'文间':'';
  $('#shell-title').classList.toggle('hidden',['mine','search','settings','login'].includes(view));
  $('#shell-publish').classList.toggle('hidden',!['discover','search'].includes(view));
  $('#shell-settings').classList.toggle('hidden',!['mine','chats'].includes(view));
  $('#shell-back').classList.toggle('hidden',!['login','settings'].includes(view));
  document.body.dataset.view=view;
}

function setupShell(){
  const header=document.querySelector('header');
  header.insertAdjacentHTML('afterbegin',`<button class="icon-button shell-back hidden" id="shell-back" aria-label="返回我的">${shellIcon('back')}</button><span class="shell-wordmark" id="shell-title">文间</span><button class="mode-button shell-mode hidden" id="shell-mode"></button><button class="mode-button shell-role hidden" id="shell-role"></button><button class="icon-button shell-settings hidden" id="shell-settings" aria-label="设置">${shellIcon('settings')}</button><button class="icon-button shell-publish" id="shell-publish" aria-label="发布">${shellIcon('plus')}</button>`);
  header.querySelector('nav').innerHTML=[['discover','发现'],['search','搜索'],['chats','私聊'],['mine','我的']].map(([id,label])=>`<button class="nav" data-view="${id}"><span class="nav-icon">${shellIcon(id)}${id==='chats'?dot(false):''}</span><span>${label}</span></button>`).join('');
  $('#mine-view').insertAdjacentHTML('afterbegin','<div id="mine-subheading" class="subpage-heading hidden"></div><div id="mine-shell"></div>');
  $('#mine-view').insertAdjacentHTML('afterend',`<main id="chats-view" class="hidden"><label class="chat-search">${shellIcon('search')}<input type="search" id="chat-query" placeholder="搜索聊天列表" aria-label="搜索聊天列表"></label><nav id="chat-groups" class="chat-groups" aria-label="会话分类"></nav><h2 class="ordinary-chat-heading">聊天列表</h2><div id="chat-list"></div><p class="local-note">私聊仅保存在当前浏览器，未接入实时消息服务。</p></main>`);
  $('#search').placeholder='搜索文手、业务或例文';$('#search').setAttribute('aria-label','搜索文手、业务或例文');$('.search>span').innerHTML=shellIcon('search');
  const sort=$('#sort');sort.options[0].textContent='偏好推荐';sort.add(new Option('最新发布','newest'));sort.value=interfaceState().mode==='latest'?'newest':'comprehensive';
  $('#search-scope option[value="sample"]').textContent='例文';
  $('.primary-filters').insertAdjacentHTML('beforeend','<button type="button" class="filter-more" id="filter-more" aria-expanded="false">筛选</button>');
  $('#chat-query').oninput=renderChats;
  $('#search').replaceWith($('#search').cloneNode(true)); // Search is submitted by Enter; filter changes still apply directly.
  $('#search').addEventListener('input',()=>{if(!$('#search').value){metrics.searches++;render()}});
  $('#shell-mode').onclick=()=>{interfaceState().mode=interfaceState().mode==='latest'?'preference':'latest';sort.value=interfaceState().mode==='latest'?'newest':'comprehensive';persist();render()};
  const previousReset=reset;reset=function(){interfaceState().mode='preference';previousReset();persist()};$('#reset').onclick=$('#empty-reset').onclick=reset;
  $('#shell-role').onclick=()=>{saveRoleSearch();interfaceState().role=interfaceState().role==='writer'?'client':'writer';restoreRoleSearch();mineSection='profile';persist();render();updateShell()};
  $('#shell-publish').onclick=publishChooser;$('#shell-settings').onclick=()=>setView('settings');
  $('#shell-back').onclick=()=>{if(identitySession){finishIdentity(false);return}mineSection='profile';setView('mine')};
  $('#filter-more').onclick=()=>{const d=$('.advanced-filters'),open=!d.open;d.open=open;d.style.display=open?'block':'none';$('#filter-more').setAttribute('aria-expanded',String(open))};
  $('#sort').addEventListener('change',()=>{if(['newest','comprehensive'].includes(sort.value)){interfaceState().mode=sort.value==='newest'?'latest':'preference';persist();updateShell()}});
  // Main-view entries open full pages, rather than changing a tab underneath the home.
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
    if(b.dataset.view){stop();if(b.dataset.view==='mine')mineSection='profile';setView(b.dataset.view);return}
    if(b.dataset.shellSection||b.dataset.mine){stop();openMineSection(b.dataset.shellSection||b.dataset.mine);return}
    if(b.hasAttribute('data-mine-home')){stop();mineSection='profile';renderMine();window.scrollTo(0,0);return}
    if(b.hasAttribute('data-shell-identity')){stop();identityForm();$('#mine-shell').classList.add('hidden');return}
    if(b.hasAttribute('data-open-chats')){stop();setView('chats');return}
    if(b.dataset.chatGroup){stop();openChatGroup(b.dataset.chatGroup);return}
    if(b.dataset.offerReviews){stop();showOfferReviews(b.dataset.offerReviews);return}
    if(b.dataset.detailSave){stop();const id=b.dataset.detailSave;saved.has(id)?saved.delete(id):saved.add(id);b.setAttribute('aria-pressed',String(saved.has(id)));persist();render();return}
    if(b.hasAttribute('data-long-image')){stop();const w=writers.find(w=>w.id===b.dataset.offerImage),im=w&&offerImages(w)[+b.dataset.longImage];if(im)showOriginal(im.url,im.name);return}
    if(b.dataset.toggleOffer){stop();const w=writers.find(w=>w.id===b.dataset.toggleOffer&&w.ownerId===meId);if(w){w.available=!w.available;persist();profile(w.id);render()}return}
    if(b.dataset.saveDemand){stop();const ids=new Set(interfaceState().savedDemands||[]);ids.has(b.dataset.saveDemand)?ids.delete(b.dataset.saveDemand):ids.add(b.dataset.saveDemand);interfaceState().savedDemands=[...ids];persist();b.setAttribute('aria-pressed',String(ids.has(b.dataset.saveDemand)));b.textContent=ids.has(b.dataset.saveDemand)?'已收藏需求':'收藏需求';return}
    if(b.dataset.clearRecords==='browsing')interfaceState().demandHistory=[];
    if(b.hasAttribute('data-shell-feedback')){stop();feedback();return}
    if(b.hasAttribute('data-shell-clear')){stop();$('#clear-data').click();return}
  },true);
  document.addEventListener('click',e=>{if(e.target.matches('[data-zoom-image]'))e.target.closest('.image-viewer').classList.toggle('is-zoomed')});
  document.addEventListener('input',e=>{if(e.target.dataset.groupSearch)refreshChatGroup()});
  document.addEventListener('change',e=>{const t=e.target;if(!t.dataset.threadCategory||!Object.hasOwn(chatCategories,t.value))return;const thread=conversations.find(c=>c.id===t.dataset.threadCategory);if(thread){thread.category=t.value;persist();renderChats()}});
}
let migratedChatCategories=false;
for(const t of conversations)if(!Object.hasOwn(chatCategories,t.category)){t.category=chatCategory(t);migratedChatCategories=true}
if(migratedChatCategories)persist();
setupShell();mineSection='profile';render();updateModalControls();
