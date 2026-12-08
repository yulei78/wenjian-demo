'use strict';

// Identity, offers and characters are separate entities; v5 IDs remain valid.
let memberProfiles=Array.isArray(initial.memberProfiles)?initial.memberProfiles:[];
let characterCards=Array.isArray(initial.characterCards)?initial.characterCards:[];
let offerComments=Array.isArray(initial.offerComments)?initial.offerComments:[];
let cooperationReviews=Array.isArray(initial.cooperationReviews)?initial.cooperationReviews:[];
let characterQuery='',pendingIdentityAction=null,identitySession=null;
let editingPersonal=false;
const modalTrail=[],pageTrail=[];
let suppressModalHistory=false;
const meId='member-local';
const baseRender=render,baseRenderMine=renderMine,baseRenderSettings=renderSettings;
const baseSetView=setView,baseRequestForm=requestForm,basePreviewRequest=previewRequest;
const baseDemandCard=demandCard,baseDemandDetail=demandDetail,baseConversationFor=conversationFor;
const baseRenderChat=renderChat,baseDemandForm=demandForm,baseApplyDemand=applyDemandForm;
const baseLoadImages=loadImages;

function member(id){return memberProfiles.find(p=>p.id===id)}
function myMember(){return member(meId)}
function ownerOf(w){return member(w.ownerId)||{id:w.ownerId,name:w.name||'文手',bio:''}}
function offerTitle(w){return w.title||'文字约稿橱窗'}
function uniqueId(prefix){return prefix+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)}
function seedMembers(){
 const result=seedWriters.map(w=>({id:'member-'+w.id,name:w.name,bio:w.sign||'',onlineHours:'',showActivity:false}));
 for(const d of demands.filter(d=>!d.mine))if(!result.some(p=>p.id==='member-'+d.id))result.push({id:'member-'+d.id,name:d.author,bio:'这里记录我的约稿需求与已经公开的合作。',showActivity:false});
 return result;
}
function migrateCommunity(){
 for(const p of seedMembers())if(!member(p.id))memberProfiles.push(p);
 const legacy=writers.find(w=>w.id.startsWith('local-'));
 if(!myMember())memberProfiles.push({id:meId,name:legacy?.name||'',bio:legacy?.sign||'',onlineHours:'',showActivity:false,lastActiveAt:null});
 if(legacy&&myMember()&&!myMember().name){myMember().name=legacy.name||'';myMember().bio=myMember().bio||legacy.sign||''}
 const me=myMember();if(me.accountName===undefined||(!me.accountName&&me.name&&!me.penName))me.accountName=me.name||'';if(me.penName===undefined)me.penName='';me.name=me.penName||me.accountName;
 for(const p of memberProfiles)if(p.isNew===undefined)p.isNew=p.id===meId?(writers.some(w=>w.id.startsWith('local-'))?writers.some(w=>w.id.startsWith('local-')&&w.isNew):true):seedWriters.some(w=>'member-'+w.id===p.id&&w.isNew);
 for(const w of writers){if(w.id.startsWith('local-')&&!w.legacyName)w.legacyName=w.name;w.ownerId=w.ownerId||(w.id.startsWith('local-')?meId:'member-'+w.id);w.title=w.title||'文字约稿与例文';if(!w.id.startsWith('local-')&&w.title==='文字约稿与例文')w.title=({w1:'日常片段与重逢书信',w2:'奇幻世界观与人物小传',w3:'轻快日常与关系短篇',w4:'人物心理与生活叙事',w5:'悬疑短篇与氛围故事',w6:'古风书信与离别重逢'})[w.id]||w.title;w.service=w.service||'文字创作';w.priceUnit=w.priceUnit||'千字';if(w.demo){const seed=seedWriters.find(s=>s.id===w.id);w.title=seed.title;w.service=seed.service}}
 for(const d of demands){d.ownerId=d.ownerId||(d.mine?meId:'member-'+d.id);d.characterIds=Array.isArray(d.characterIds)?d.characterIds:[]}
 for(const r of requests)r.clientId=r.clientId||meId;
 syncIdentityNames();
}
function syncIdentityNames(){
 for(const w of writers){const p=member(w.ownerId);if(p){w.name=p.name||'尚未填写笔名';w.isNew=!!p.isNew}}
 for(const d of demands){const p=member(d.ownerId);if(p)d.author=p.name||'尚未填写称呼'}
 for(const t of conversations){const w=writers.find(w=>w.id===t.writerId),d=demands.find(d=>d.id===t.demandId);if(w)t.writerName=ownerOf(w).name;t.clientName=d?member(d.ownerId)?.name||d.author:myMember()?.name||'单主演示'}
}
persist=function(){
 try{localStorage.setItem('wenjian-demo-v6',JSON.stringify({writers:writers.filter(w=>w.id.startsWith('local-')),saved:[...saved],requests,feedbacks,reviews:localReviews,browsingHistory,searchHistory,ocrPreference,demandEpoch,demands,conversations,settings:appSettings,communityVersion:6,memberProfiles,characterCards,offerComments,cooperationReviews}));return true}
 catch{toast('本机存储空间不足或不可用，本次内容尚未保存。请保留页面并重试。');return false}
};

function modalBackLabel(){const k=modalTrail.at(-1)?.kicker||'';return !k?'← 返回列表':k.includes('文风比较')?'← 返回比较':k.startsWith('发布 ·')?'← 返回发布选择':k.includes('人设卡')?'← 返回人设卡':k.includes('私聊')?'← 返回私聊':k.includes('个人主页')?'← 返回个人主页':k.includes('橱窗')?'← 返回橱窗':'← 返回上一页'}
openModal=function(kicker,content){
 if(!$('#modal').open){lastFocus=document.activeElement;modalTrail.length=0}
 else if(!suppressModalHistory&&$('#dialog-kicker').textContent!==kicker){
  const nodes=[...$('#modal-body').childNodes];modalTrail.push({kicker:$('#dialog-kicker').textContent,nodes,scroll:$('#modal').scrollTop,focus:document.activeElement});
 }
 $('#dialog-kicker').textContent=kicker;$('#modal-body').innerHTML=content;
 $('#back-modal').textContent=modalBackLabel();
 if(!$('#modal').open)$('#modal').showModal();$('#modal').scrollTop=0;
};
function exitModal(){modalTrail.length=0;if($('#modal').open)$('#modal').close();lastRecordedWriter=null;lastFocus?.focus()}
closeModal=function(force=false){
 if(force===true){exitModal();return}
 const old=modalTrail.pop();if(!old){exitModal();return}
 $('#dialog-kicker').textContent=old.kicker;$('#modal-body').replaceChildren(...old.nodes);$('#modal').scrollTop=old.scroll;$('#back-modal').textContent=modalBackLabel();old.focus?.focus();
};
$('#close-modal').onclick=()=>closeModal();$('#back-modal').onclick=()=>closeModal();
 document.addEventListener('click',e=>{const t=e.target.closest('button');if(t?.dataset.readSample){metrics.sampleReads++;profile(t.dataset.readSample,0,true)}});
$('#modal').addEventListener('cancel',e=>{e.preventDefault();closeModal()});
function replaceModal(action){suppressModalHistory=true;try{action()}finally{suppressModalHistory=false}}
setView=function(v,back=false){
 if(identitySession&&v!==(editingPersonal?'mine':'login'))abandonIdentity();
 if($('#modal').open)exitModal();
 const target=['requests','saved'].includes(v)?'mine':v;
 if(!back&&target!==view&&view!=='login')pageTrail.push({view,section:mineSection,scroll:window.scrollY});
 baseSetView(v);updateIdentityEntry();$('#page-back').disabled=pageTrail.length===0&&!identitySession;
};
$('#page-back').onclick=()=>{if(identitySession){finishIdentity(false);return}const previous=pageTrail.pop();if(!previous)return;mineSection=previous.section;setView(previous.view,true);window.scrollTo({top:previous.scroll,behavior:'auto'})};

function updateIdentityEntry(){const p=myMember();$('#identity-entry').textContent=p?.name?p.name:'体验登录';$('#identity-entry').setAttribute('aria-label',p?.name?'打开我的文间':'体验登录并填写个人资料')}
function suspendIdentityModal(){if(!$('#modal').open)return null;const state={nodes:[...$('#modal-body').childNodes],kicker:$('#dialog-kicker').textContent,scroll:$('#modal').scrollTop,trail:modalTrail.splice(0),focus:document.activeElement};$('#modal').close();return state}
function restoreIdentityModal(state){if(!state)return;modalTrail.splice(0,modalTrail.length,...state.trail);$('#dialog-kicker').textContent=state.kicker;$('#modal-body').replaceChildren(...state.nodes);$('#back-modal').textContent=modalBackLabel();$('#modal').showModal();$('#modal').scrollTop=state.scroll;state.focus?.focus()}
function abandonIdentity(){identitySession=null;pendingIdentityAction=null;editingPersonal=false;$('#identity-content').innerHTML='';$('#mine-profile-editor').innerHTML='';$('#mine-profile-editor').classList.add('hidden')}
function beginIdentity(action=null){
 if(identitySession){if(action)pendingIdentityAction=action;return}
 const state={view,section:mineSection,scroll:window.scrollY,trailLength:pageTrail.length,modal:suspendIdentityModal()};
 pendingIdentityAction=action;identitySession=state;editingPersonal=!!myMember()?.name;
 setView(editingPersonal?'mine':'login');
 $('#identity-content').innerHTML='';$('#mine-profile-editor').innerHTML='';$('#mine-profile-editor').classList.add('hidden');const host=editingPersonal?$('#mine-profile-editor'):$('#identity-content');host.innerHTML=identityFields();host.classList.remove('hidden');if(editingPersonal)host.scrollIntoView({block:'start',behavior:'auto'});
}
function finishIdentity(saved){
 const state=identitySession,next=saved?pendingIdentityAction:null;abandonIdentity();if(!state)return;
 pageTrail.length=state.trailLength;mineSection=state.section;setView(state.view,true);window.scrollTo({top:state.scroll,behavior:'auto'});restoreIdentityModal(state.modal);
 if(next)next();
}
function ensureIdentity(action){if(myMember()?.name){action();return}beginIdentity(action)}
function identityForm(){beginIdentity()}
function identityFields(){const p=myMember();return `<form id="identity-form" class="identity-form"><h2>${p.name?'编辑个人资料':'填写你的个人资料'}</h2><p class="subtle">资料直接显示在“我的”。不设置笔名时，沿用账户名；发布橱窗和需求无需再填。</p><label class="field">账户名 <span class="required-note">必填</span><input name="accountName" required maxlength="30" value="${esc(p.accountName||'')}" autocomplete="username" placeholder="你的账户名称（本机体验）"></label><label class="field">笔名（选填）<input name="penName" maxlength="30" value="${esc(p.penName||'')}" autocomplete="nickname" placeholder="留空则沿用账户名"></label><label class="field">自我介绍（选填）<textarea name="bio" maxlength="2000" placeholder="介绍你自己；业务范围和例文分别放进橱窗。">${esc(p.bio)}</textarea></label><label class="field">常用在线时段（选填）<input name="onlineHours" maxlength="80" value="${esc(p.onlineHours||'')}" placeholder="例如：通常晚间回复，周末时间较多"></label><label class="remember-choice"><input type="checkbox" name="showActivity" ${p.showActivity?'checked':''}>在主页展示最近活跃时间（本机记录）</label><p id="identity-status" role="alert" class="subtle"></p><div class="form-actions"><button type="button" class="btn quiet" data-cancel-identity>取消并返回</button><button class="btn" type="submit">${p.name?'保存个人资料':'保存并继续体验'}</button></div></form>`}
function openMyPage(){mineSection='profile';setView('mine')}
function requireReviewOrder(orderId,role){const r=requests.find(r=>r.id===orderId);return r?.completedAt&&!cooperationReviews.some(x=>x.orderId===r.id&&x.role===role)?r:null}
function writerStats(ownerId){
 const all=requests.filter(r=>r.isWriting!==false&&writers.find(w=>w.id===r.writerId)?.ownerId===ownerId&&r.acceptedAt);
 const ended=all.filter(r=>r.completedAt||r.failedAt),done=ended.filter(r=>r.completedAt&&r.deliveredAt);
 const timed=done.filter(r=>r.deadline),onTime=timed.filter(r=>new Date(r.deliveredAt)<=new Date(r.deadline+'T23:59:59+08:00'));
 return {finished:done.length,ended:ended.length,timed:timed.length,onTime:onTime.length,ongoing:all.filter(r=>!r.completedAt&&!r.failedAt).length};
}
function statsHtml(ownerId){const s=writerStats(ownerId);return `<div class="trust-grid"><div><small>本机演示准时率</small><strong>${s.timed?Math.round(s.onTime/s.timed*100)+'%':'暂无数据'}</strong><span>${s.timed?`${s.onTime}/${s.timed} 次已记录交稿`:'需要交期与交稿记录'}</span></div><div><small>本机演示完稿率</small><strong>${s.ended?Math.round(s.finished/s.ended*100)+'%':'暂无数据'}</strong><span>${s.ended?`${s.finished}/${s.ended} 次已结束文字合作`:'进行中的合作不计入'}</span></div><div><small>在线信息</small><strong>未接入实时状态</strong><span>${esc(member(ownerId)?.onlineHours||'常用在线时段未填写')}</span></div></div><details class="metric-help"><summary>统计口径与保障说明</summary><p>这项统计只覆盖本机已确认接单且按千字计价的订单；其他计价单位暂不参与。完稿率按已交稿并完成／已结束订单计算；进行中不计，明确未完稿结束计入分母。准时率只计算有交期与交稿时间的已完成订单。改约交期后按双方确认的新交期计算。示例评价不参与统计。本版没有真实履约核验、资金托管或赔付能力。</p></details>`}
function publicCollaborations(ownerId,offerId=null){return requests.filter(r=>r.completedAt&&r.publicCollaboration&&(!offerId||r.writerId===offerId)&&(r.clientId===ownerId||writers.find(w=>w.id===r.writerId)?.ownerId===ownerId))}
function cooperationHtml(ownerId,offerId=null){
 const list=cooperationReviews.filter(r=>r.targetId===ownerId&&(!offerId||requests.find(o=>o.id===r.orderId)?.writerId===offerId));
 const links=publicCollaborations(ownerId,offerId);
 return `<h3>合作对象与合作评价</h3><p class="subtle">仅展示选择公开的合作对象；评价来自已完成的本机模拟订单，不代表真实核验。对单主的评价与对文手的评价分开展示。</p>${links.length?`<div class="collaborators">${links.map(r=>{const w=writers.find(w=>w.id===r.writerId),other=r.clientId===ownerId?w?.ownerId:r.clientId;return `<button class="chip" data-member="${esc(other)}">${esc(member(other)?.name||'已移除用户')} · ${r.clientId===ownerId?'合作文手':'过往单主'}</button>`}).join('')}</div>`:'<p class="subtle">暂无公开的本机合作对象。</p>'}${list.length?list.map(r=>`<article class="review-entry"><div>${requests.find(o=>o.id===r.orderId)?.publicCollaboration?`<button class="text-btn" data-member="${esc(r.authorId)}">${esc(member(r.authorId)?.name||'合作方')}</button>`:'<span class="subtle">合作方（未公开身份）</span>'}<span class="subtle">${r.role==='writer'?'文手对单主':'单主对文手'} · 本机订单评价</span></div><div class="tags">${r.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div><p>${esc(r.text)}</p></article>`).join(''):'<div class="review-empty">暂无已完成订单的合作评价。</div>'}`;
}
function memberPage(id){const p=member(id);if(!p)return;const offers=writers.filter(w=>w.ownerId===id&&!w.deletedAt),needs=demands.filter(d=>d.ownerId===id&&!d.deletedAt);openModal('个人主页 · '+p.name,`<div class="profile-title"><span class="avatar">${esc(p.name?.[0]||'文')}</span><div><h2>${esc(p.name)}</h2><span class="subtle">个人资料 · ${offers.length} 个业务橱窗</span></div></div><p class="free-description">${esc(p.bio||'还没有填写自我介绍。')}</p>${p.showActivity&&p.lastActiveAt?`<p class="subtle">最近活跃 ${formatTime(p.lastActiveAt)} · 仅本机记录</p>`:''}${id===meId?'<button class="btn quiet" data-edit-identity>编辑我的资料</button>':''}${statsHtml(id)}<h3>业务橱窗</h3>${offers.length?`<div class="member-offers">${offers.map(w=>cardHtml(w,'member')).join('')}</div>`:'<p class="subtle">还没有公开的业务橱窗。</p>'}${needs.length?'<h3>约稿需求</h3>'+needs.map(demandCard).join(''):''}<h3>公开人设卡</h3>${publicCharacterCards(id).map(characterTile).join('')||'<p class="subtle">没有公开的人设卡。</p>'}${cooperationHtml(id)}`)}

writerDescription=function(w){return w.description||w.scope||''};
priceLabel=function(w){return w.demo?`¥xx<small>/ ${esc(w.priceUnit||'千字')}</small>`:w.price?`¥${esc(w.price)}<small>/ ${esc(w.priceUnit||'千字')}起</small>`:'<span class="ask-price">价格可咨询</span>'};
searchFields=function(w){const p=ownerOf(w);return {intro:[p.name,p.bio,offerTitle(w),w.service,writerDescription(w),w.scope,w.limits,...(w.genre||[]),...(w.style||[])].join(' ').toLowerCase(),sample:(w.samples||[]).map(s=>[s.title,s.author,s.work,s.text].join(' ')).join(' ').toLowerCase(),review:[...reviewList(w),...cooperationReviews.filter(r=>r.role==='client'&&requests.find(o=>o.id===r.orderId)?.writerId===w.id)].map(r=>(r.text||'')+' '+(r.tags||[]).join(' ')).join(' ').toLowerCase()}};
const originalSortedWriters=sortedWriters;
sortedWriters=function(){
 const unit=$('#pricing-scope').value,priceSet=$('#price-min').value!==''||$('#price-max').value!=='',sort=$('#sort').value;
 if(unit==='all'&&(priceSet||sort.startsWith('price-'))){$('#search-hint').textContent='请先选择计价单位，再比较价格。示例的 ¥xx 不参加金额筛选。';searchNotice='请先选择计价单位';return []}
 searchNotice='';let list=originalSortedWriters().filter(w=>unit==='all'||w.priceUnit===unit);
 const service=$('#service-filter').value,genre=$('#genre-filter').value,style=$('#style-filter').value;
 list=list.filter(w=>(!service||w.service===service)&&(!genre||(w.genre||[]).includes(genre))&&(!style||(w.style||[]).includes(style)));
 if(priceSet&&!writers.some(w=>!w.deletedAt&&!w.demo&&w.price!=null)){searchNotice='当前示例没有实际报价';$('#search-hint').textContent='¥xx 是价格占位符，不是 0 元。清除金额范围后可继续浏览示例。'}
 return list;
};
let searchNotice='';
function refreshFilterOptions(){for(const [id,values] of [['service-filter',writers.map(w=>w.service)],['genre-filter',writers.flatMap(w=>w.genre||[])],['style-filter',writers.flatMap(w=>w.style||[])]]){const select=$('#'+id);for(const value of new Set(values.filter(Boolean))){if([...select.options].some(o=>o.value===value))continue;const option=document.createElement('option');option.value=option.textContent=value;select.append(option)}}}

function sampleSourceHtml(item){return item?.author?`<p class="sample-source">${esc(item.author)}《${esc(item.work)}》节选 <a href="${esc(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">查看原文出处</a><span>用于阅读演示，非此示例文手作品</span></p>`:''}
function contactButtons(w){return `<button class="btn" data-chat-writer="${esc(w.id)}" data-chat-demand="${esc(profileDemandContext||'')}" data-chat-role="${demands.find(d=>d.id===profileDemandContext)?.mine===false?'writer':'client'}">直接咨询</button><button class="btn quiet" data-request="${esc(w.id)}" ${w.available?'':'disabled'}>填写约稿需求</button>`}
cardHtml=function(w,context='discover'){
 const p=ownerOf(w),cover=(w.images||[]).find(i=>imageUrls.has(i.id)),item=w.samples?.[0];
 return `<article class="writer-card" data-writer-id="${esc(w.id)}"><div class="offer-eyebrow"><span class="writer-kind">${esc(w.service||'文字创作')}</span>${w.demo?'<span class="demo-badge">示例橱窗</span>':''}</div><h3 class="offer-card-title"><button data-profile="${esc(w.id)}">${esc(offerTitle(w))}</button></h3>${context==='search'&&searchMatchLabel(w)?`<div class="match-source">命中：${searchMatchLabel(w)}</div>`:''}<p class="writer-description">${esc(writerDescription(w))}</p>${cover?`<button class="cover-button" data-profile="${esc(w.id)}" aria-label="查看${esc(offerTitle(w))}的展示原图"><img class="sample-cover" src="${imageUrls.get(cover.id)}" alt="${esc(cover.name)}" loading="lazy"><span>查看原图</span></button>`:`<button class="sample-preview" data-read-sample="${esc(w.id)}" aria-label="阅读${esc(item?.work||offerTitle(w))}完整展示片段"><span class="sample">${esc((item?.text||'点进橱窗查看业务材料与合作约定。').replace(/\n/g,' '))}</span><span class="read-label">阅读完整片段${item?' · '+item.text.replace(/\s/g,'').length+'字':''}</span></button>`}${item?.author?`<p class="card-source">${esc(item.author)}《${esc(item.work)}》· 名著节选</p>`:''}<div class="writer-heading"><button class="member-link" data-member="${esc(p.id)}"><span class="avatar">${esc(p.name[0]||'文')}</span><span>${esc(p.name)}<small>个人主页</small></span></button><button class="save ${saved.has(w.id)?'saved':''}" data-save="${esc(w.id)}" aria-label="${saved.has(w.id)?'取消收藏':'收藏'}${esc(offerTitle(w))}" aria-pressed="${saved.has(w.id)}">${saved.has(w.id)?'♥':'♡'}</button></div><div class="writer-meta"><div class="price">${priceLabel(w)}</div><span class="availability ${w.available?'':'busy'}">${w.available?'可咨询 · '+timeLabel(w):'暂不接单'}</span></div><div class="card-actions"><label class="compare-check"><input type="checkbox" data-compare="${esc(w.id)}" ${compare.has(w.id)?'checked':''}>比较</label><button class="btn quiet" data-profile="${esc(w.id)}">查看业务</button><button class="btn" data-chat-writer="${esc(w.id)}">咨询</button></div></article>`;
};
profile=function(id,sample=0,read=false){
 const w=writers.find(w=>w.id===id);if(!w)return;if(w.deletedAt){removedContent('writer',w);return}if(view==='search')rememberSearch();recordBrowse(id);profileId=id;metrics.profileViews++;
 const reading=read||document.activeElement?.hasAttribute('data-sample');const p=ownerOf(w),item=w.samples?.[sample]||w.samples?.[0];
 openModal('业务橱窗 · '+offerTitle(w),`<div class="offer-eyebrow"><span class="tag">${esc(w.service||'文字创作')}</span>${w.demo?'<span class="demo-badge">示例橱窗</span>':''}<button class="text-btn" data-member="${esc(p.id)}">${esc(p.name)}的个人主页</button></div><h2>${esc(offerTitle(w))}</h2><div class="offer-contact-bar">${contactButtons(w)}<small>可先沟通，不必先下单</small></div>${w.demo?'<p class="demo-note">本橱窗用于流程试用。例文为名著片段，¥xx 为价格占位。</p>':''}<p class="free-description">${esc(writerDescription(w))}</p><div class="profile-facts"><div><small>本业务起价</small><strong>${priceLabel(w)}</strong></div><div><small>参考工期</small><strong>${timeLabel(w)}</strong></div><div><small>可接档期</small><strong>${esc(w.availabilityNote||'请先咨询确认')}</strong></div><div><small>业务状态</small><strong>${w.available?'可以咨询':'暂停接单，可先咨询'}</strong></div></div><section class="offer-boundaries"><h3>接稿范围与边界</h3><p>${esc(w.limits||'以业务介绍为准，不确定的内容可先咨询。')}</p><p class="subtle">题材：${esc((w.genre||[]).join('、')||'见业务介绍')}　风格：${esc((w.style||[]).join('、')||'以例文判断')}</p></section>${w.ownerId===meId?`<div class="owner-actions"><button class="text-btn" data-edit-offer="${esc(id)}">编辑橱窗</button><button class="text-btn danger" data-delete-writer="${esc(id)}">删除我的橱窗</button></div>`:''}<section id="offer-reading" class="offer-reading" tabindex="-1"><div class="reading-heading"><h3>例文与展示</h3>${item?`<span>${item.text.replace(/\s/g,'').length} 字 · ${w.samples.length} 篇展示</span>`:''}</div><div class="gallery offer-gallery">${gallery(w)}</div>${item?`<div class="sample-tabs">${w.samples.map((s,i)=>`<button class="chip ${i===sample?'active':''}" data-sample="${i}" data-id="${esc(id)}" aria-pressed="${i===sample}">${esc(s.title)}</button>`).join('')}</div>${sampleSourceHtml(item)}<article class="full-sample">${esc(item.text)}</article>`:'<p class="subtle">暂无文字版例文，可查看上方展示图片。</p>'}</section><div class="offer-sections"><button class="btn quiet" data-offer-comments="${esc(id)}">橱窗评论区 · ${offerComments.filter(c=>c.offerId===id).length} 条留言</button><button class="btn quiet" data-member="${esc(p.id)}">个人主页与合作记录</button></div>${cooperationHtml(p.id,id)}${(seedReviews[id]||[]).length?`<details class="legacy-review"><summary>原演示版示例评价（非真实订单）</summary>${seedReviews[id].map(r=>`<p>${esc(r.author)}：${esc(r.text)}</p>`).join('')}</details>`:''}<div class="profile-bottom"><span class="subtle">私聊、填写与上传仅保存在当前浏览器。真实交易保障尚未接入。</span><button class="btn quiet" data-modal-back>返回上一页</button></div>`);
 if(reading){$('#offer-reading').scrollIntoView({block:'start'});$('#offer-reading').focus({preventScroll:true})}
};
showCompare=function(){if(compare.size!==2)return;metrics.comparisons++;const ws=[...compare].map(id=>writers.find(w=>w.id===id)).filter(Boolean);openModal('文风比较 · 看看不同的表达',`<h2>比较两个业务橱窗</h2><p class="subtle">深入了解后点返回或右上角关闭，会回到这里；已选橱窗保持不变。</p><div class="compare-grid">${ws.map(w=>`<section><h3>${esc(ownerOf(w).name)}</h3><p>${esc(offerTitle(w))}</p><p class="subtle">${priceLabel(w)} · ${timeLabel(w)}</p>${w.samples?.length?`${sampleSourceHtml(w.samples[0])}<div class="full-sample">${esc(w.samples[0].text)}</div>`:gallery(w)}<button class="btn quiet" data-profile="${esc(w.id)}">了解这个橱窗</button></section>`).join('')}</div>`)};

joinForm=function(){ensureIdentity(()=>offerForm())};
function offerForm(id=null){
 const w=writers.find(w=>w.id===id&&w.ownerId===meId&&!w.deletedAt),p=myMember();profileDemandContext=null;
 openModal('发布业务橱窗',`<h2>${w?'编辑业务橱窗':'发布一个新橱窗'}</h2><div class="identity-summary">使用个人资料：<strong>${esc(p.name)}</strong><span class="subtle">在“我的”统一管理</span></div><p class="subtle">同一位文手可以有多个橱窗。这里只填本次业务与材料，自我介绍不需要重复填写。</p><form id="offer-form" data-offer-id="${esc(id||'')}"><div class="form-grid"><label class="field wide">橱窗名称<input name="title" required maxlength="80" value="${esc(w?.title||'')}" placeholder="例如：书信短篇／短打排版／OC创作交流"></label><label class="field">业务说明词（选填）<input name="service" maxlength="60" value="${esc(w?.service||'')}" placeholder="自由填写，不限定业务分类"></label><input type="hidden" name="available" value="${w?.available===false?'no':'yes'}"><label class="field wide">本橱窗介绍<input type="hidden" name="ownerId" value="${meId}"><textarea name="description" required maxlength="5000" placeholder="粘贴这一组业务的说明、接稿范围与边界。">${esc(w?.description||'')}</textarea></label><label class="field">题材标签（选填，顿号分隔）<input name="topics" maxlength="120" value="${esc((w?.genre||[]).join("、"))}" placeholder="例如：现代、古风、西幻"></label><label class="field">风格标签（选填，顿号分隔）<input name="styles" maxlength="120" value="${esc((w?.style||[]).join("、"))}" placeholder="例如：白描、抒情"></label><label class="field">可接档期（选填）<input name="availabilityNote" maxlength="120" value="${esc(w?.availabilityNote||"")}" placeholder="例如：月底可开工，或先咨询"></label><label class="field wide">不接范围／合作边界（选填）<textarea name="boundaries" maxlength="2000">${esc(w?.limits||"")}</textarea></label><label class="field wide">接稿条、例文或业务展示长图<input id="offer-images" type="file" accept="image/png,image/jpeg,image/webp" multiple><small>不限制长宽，保留原图。最多12张、每张30MB；支持PNG、JPG、WebP。${w?.images?.length?'不重新上传就保留现有图片。':''}</small></label><div id="offer-upload-preview" class="upload-preview wide"></div><label class="field wide">文字例文／补充材料（选填）<textarea name="sample" maxlength="20000">${esc(w?.samples?.[0]?.text||'')}</textarea></label><label class="field">起价（元，选填）<input name="price" type="number" min="1" max="100000" value="${esc(w?.price||'')}"></label><label class="field">计价单位<select name="priceUnit">${['千字','次','小时','张'].map(u=>`<option ${w?.priceUnit===u?'selected':''}>${u}</option>`).join('')}</select></label><label class="field">通常交付时限（小时，选填）<input name="hours" type="number" min="1" max="8760" value="${esc(w?writerHours(w)||'':'')}"></label></div><p class="subtle">价格和时限按具体业务展示；不同计价单位不会混在一起比较价格。业务内容仍需符合双方边界。</p><p id="offer-status" role="status" class="subtle"></p><div class="form-actions"><button type="button" class="btn quiet" data-modal-back>← 返回${w?'橱窗':'发布选择'}</button><button class="btn" type="submit">${w?'保存橱窗修改':'发布橱窗（仅本机）'}</button></div></form>`);
 $('#offer-images').onchange=()=>{$('#offer-upload-preview').textContent=[...$('#offer-images').files].map(f=>f.name).join(' · ')};
}
function validateUploads(files,max=12){if(files.length>max||files.some(f=>f.size>30*1024*1024||!['image/jpeg','image/png','image/webp'].includes(f.type)))throw Error(`请使用最多${max}张PNG、JPG或WebP图片，每张30MB以内；长宽不限。`)}
function commentsPage(id){const w=writers.find(w=>w.id===id&&!w.deletedAt);if(!w)return;const cs=offerComments.filter(c=>c.offerId===id);openModal('橱窗评论区 · '+offerTitle(w),`<h2>橱窗评论区</h2><button class="text-btn" data-profile="${esc(id)}">${esc(offerTitle(w))} ↗</button><p class="subtle">这里用于公开询问业务、交流感受，不作为已经合作的证明。完成交易后才能写合作评价。</p>${cs.map(c=>`<article class="review-entry"><button class="text-btn" data-member="${esc(c.authorId)}">${esc(member(c.authorId)?.name||'用户')}</button><small class="subtle"> · ${formatTime(c.createdAt)}</small><p>${esc(c.text)}</p></article>`).join('')||'<div class="review-empty">还没有留言。</div>'}<form id="offer-comment-form" data-offer-id="${esc(id)}"><label class="field">公开留言<textarea name="text" required maxlength="2000" placeholder="可以询问接稿范围、材料或排期。"></textarea></label><div class="form-actions"><button class="btn" type="submit">发布留言（本机演示）</button></div></form>`)}

// Public demand attachments remain live references; private chat shares a snapshot.
function publicCharacterCards(ownerId){return characterCards.filter(c=>c.ownerId===ownerId&&!c.deletedAt&&c.visibility==='public')}
function charactersForDemand(d){return publicCharacterCards(d.ownerId).filter(c=>(d.characterIds||[]).includes(c.id))}
function characterSnapshot(c){return {characterName:c.characterName,bio:c.bio,portrait:(c.portrait||[]).map(x=>({...x})),references:(c.references||[]).map(x=>({...x}))}}
function characterMedia(c){return [...(c.portrait||[]),...(c.references||[])]}
function characterImages(c){return characterMedia(c).map((im,i)=>{const u=imageUrls.get(im.id);return u?`<button type="button" class="character-image" data-character-image="${esc(im.id)}" aria-label="放大人设图片${i+1}"><img src="${u}" alt="${esc(im.name)}" loading="lazy"></button>`:'<span class="subtle">本机图片暂不可读</span>'}).join('')}
function characterTile(c){return `<article class="character-tile"><span class="tag">公开人设卡</span><h3>${esc(c.characterName||'未命名角色')}</h3><p>${esc(c.bio)}</p><button class="text-btn" data-public-character="${esc(c.id)}">查看人设卡 ↗</button></article>`}
function characterDetail(id,publicOnly=false){const c=characterCards.find(c=>c.id===id&&!c.deletedAt&&(publicOnly?c.visibility==='public':c.ownerId===meId));if(!c){toast('这张人设卡已隐藏或移除。');return}openModal('人设卡 · '+(c.characterName||c.name),`<span class="tag">${c.visibility==='private'?'私密 · 仅自己的卡库可见':'公开人设卡'}</span><h2>${esc(c.characterName||'未填写角色姓名')}</h2>${!publicOnly?`<p class="subtle">卡库名称：${esc(c.name)}</p>`:''}<p class="free-description">${esc(c.bio)}</p><div class="character-gallery">${characterImages(c)}</div>${c.ownerId===meId&&!publicOnly?`<div class="form-actions"><button class="btn quiet" data-edit-character="${esc(id)}">编辑人设卡</button><button class="text-btn danger" data-delete-character="${esc(id)}">删除人设卡</button></div>`:''}`)}
function characterLibrary(){
 const list=characterCards.filter(c=>c.ownerId===meId&&!c.deletedAt),filtered=list.filter(c=>[c.name,c.characterName,c.bio].join(' ').toLowerCase().includes(characterQuery.toLowerCase()));
 $('#mine-content').innerHTML=`<div class="section-top"><div><h2>我的人设卡 <small>${list.length} 张</small></h2><p>卡库名称方便自己检索；角色姓名用于对外展示。</p></div><button class="btn" data-new-character>＋ 新建人设卡</button></div><label class="field character-search">搜索卡名／角色姓名<input id="character-search" value="${esc(characterQuery)}" placeholder="例如：雨夜AU、长篇设定、角色姓名"></label><div id="character-library-list" class="character-library-list">${characterLibraryItems(filtered)}</div><p class="subtle">私密卡不会出现在公开个人主页或需求中；可以经确认单独分享给私聊对象。本版只演示本机可见性，尚无真实账号权限。</p>`;
}
function characterLibraryItems(list){return list.length?list.map(c=>`<article class="character-library-card"><div><span class="tag">${c.visibility==='private'?'私密':'公开'}</span><h3>${esc(c.name)}</h3><p>${esc(c.characterName||'未填角色姓名')} · ${esc(c.bio.slice(0,70))}</p></div><div class="character-card-actions"><button class="btn quiet" data-own-character="${esc(c.id)}">查看</button><button class="text-btn" data-edit-character="${esc(c.id)}">编辑</button></div></article>`).join(''):'<div class="empty"><h3>没有匹配的人设卡</h3><p>可以新建多张卡，或换一个搜索词。</p></div>'}
function characterForm(id=null){ensureIdentity(()=>{
 const c=characterCards.find(c=>c.id===id&&c.ownerId===meId&&!c.deletedAt);
 openModal('编辑人设卡',`<h2>${c?'编辑':'新建'}人设卡</h2><form id="character-form" data-character-id="${esc(id||'')}"><div class="form-grid"><label class="field wide">人设卡名称（自己检索用）<input name="name" required maxlength="80" value="${esc(c?.name||'')}" placeholder="例如：小雨·校园AU／世界观设定版"></label><label class="field">角色姓名<input name="characterName" required maxlength="80" value="${esc(c?.characterName||'')}"></label><label class="field">可见范围<select name="visibility"><option value="private" ${c?.visibility!=='public'?'selected':''}>私密 · 默认不对外展示</option><option value="public" ${c?.visibility==='public'?'selected':''}>公开 · 可附在需求中展示</option></select></label><label class="field wide">人物简介／设定<textarea name="bio" maxlength="12000" placeholder="人物经历、关系、世界观、创作边界等。">${esc(c?.bio||'')}</textarea></label><label class="field wide">人物立绘（选填）<input type="file" id="character-portrait" accept="image/png,image/jpeg,image/webp"><small>最多1张，原图保存。${c?.portrait?.length?'未上传则保留现有立绘。':''}</small></label><label class="field wide">参考图册（选填）<input type="file" id="character-references" accept="image/png,image/jpeg,image/webp" multiple><small>最多12张，每张30MB，长宽不限。${c?.references?.length?'未上传则保留现有图册。':''}</small></label></div><p class="subtle">设为私密会同步隐藏公开需求中的这张卡；已经发送到私聊的快照仍会保留。卡库名称不会随人设内容对外发送。</p><p id="character-status" role="status" class="subtle"></p><div class="form-actions"><button type="button" class="btn quiet" data-modal-back>← 返回</button><button class="btn" type="submit">保存人设卡</button></div></form>`)
})}
function demandCharactersHtml(d){const list=charactersForDemand(d);return `<section class="demand-characters"><h3>需求附带的人设卡</h3>${list.length?list.map(characterTile).join(''):'<p class="subtle">未附公开人设卡。</p>'}</section>`}
demandForm=function(){ensureIdentity(()=>{
 baseDemandForm();const form=$('#demand-form');form.id='community-demand-form';form.querySelector('[name=author]').closest('label').remove();
 const identity=document.createElement('p');identity.className='identity-summary';identity.textContent='使用个人资料：'+myMember().name;form.prepend(identity);
 const section=document.createElement('fieldset');section.className='character-picker';section.innerHTML=`<legend>一键附上人设卡（选填，可多选）</legend>${characterCards.filter(c=>c.ownerId===meId&&!c.deletedAt).map(c=>`<label><input type="checkbox" name="characterId" value="${esc(c.id)}" ${c.visibility==='private'?'disabled':''}><span>${esc(c.name)} · ${esc(c.characterName)}${c.visibility==='private'?'（私密，不对外展示）':''}</span></label>`).join('')||'<p class="subtle">可先到“我的→人设卡”建立资料，之后直接选用。</p>'}<p class="subtle">需求会展示公开卡的当前内容；将卡设为私密后，需求里的展示会隐藏。</p>`;
 form.querySelector('.form-actions').before(section);
})};
demandCard=function(d){const p=member(d.ownerId);let html=baseDemandCard(d);html=html.replace(`<span class="subtle">${esc(d.author)}</span>`,`<button class="text-btn" data-member="${esc(d.ownerId)}">${esc(p?.name||d.author)}的主页 ↗</button>`);const count=charactersForDemand(d).length;return count?html.replace('<div class="demand-facts">',`<span class="tag">附 ${count} 张公开人设卡</span><div class="demand-facts">`):html};
demandDetail=function(id){const d=demands.find(d=>d.id===id);if(!d)return;baseDemandDetail(id);if(d.deletedAt)return;const ownerButton=document.createElement('button');ownerButton.className='btn quiet';ownerButton.dataset.member=d.ownerId;ownerButton.textContent='查看单主个人主页与合作评价';$('#modal-body .demand-detail-heading').after(ownerButton);const box=document.createElement('div');box.innerHTML=demandCharactersHtml(d);$('#modal-body .demand-full').after(box);for(const b of $('#modal-body').querySelectorAll('[data-profile]')){const w=writers.find(w=>w.id===b.dataset.profile);if(w)b.textContent='查看 '+ownerOf(w).name+' · '+offerTitle(w)}};
applyDemandForm=function(id){baseApplyDemand(id);const select=$('#apply-demand-form [name=writerId]');if(select)for(const o of select.options){const w=writers.find(w=>w.id===o.value);if(w)o.textContent=ownerOf(w).name+' · '+offerTitle(w)+(w.ownerId===meId?'':' · 示例')}};
conversationFor=function(writerId,demandId,role='client'){let thread;baseConversationFor(writerId,demandId,role);thread=conversations.find(t=>t.id===(demandId||'direct')+':'+writerId);syncIdentityNames();persist();return thread};
renderChat=function(id){
 baseRenderChat(id);const t=conversations.find(t=>t.id===id);if(!t)return;
 const bubbles=[...$('#modal-body').querySelectorAll('.chat-bubble')];t.messages.forEach((m,i)=>{if(m.characterSnapshot&&bubbles[i]){const c=m.characterSnapshot,box=document.createElement('div');box.className='shared-character';box.innerHTML=`<span class="tag">${m.privateShare?'经确认单独分享的人设快照':'人设卡快照'}</span><h3>${esc(c.characterName)}</h3><p>${esc(c.bio)}</p><div class="character-gallery">${characterImages(c)}</div>`;bubbles[i].append(box)}});
 const bar=document.createElement('div');bar.className='chat-character-bar';bar.innerHTML=`<button type="button" class="btn quiet" data-share-character-thread="${esc(id)}">＋ 选择人设卡发送</button><span class="subtle">可选自己的多张人设卡，私密卡发送前会确认。</span>`;$('#chat-form').prepend(bar);
 const scroller=$('#modal-body .chat-messages');scroller.scrollTop=scroller.scrollHeight;
};
function shareCharacterForm(threadId){const t=conversations.find(t=>t.id===threadId);if(!t)return;ensureIdentity(()=>{
 const list=characterCards.filter(c=>c.ownerId===meId&&!c.deletedAt);
 openModal('私聊 · 选择人设卡',`<h2>给当前会话发送人设卡</h2><p>${esc(t.clientName)} ↔ ${esc(t.writerName)}</p><p class="subtle">发送的是当时内容的副本；之后编辑或设为私密，不会收回已发送的资料。本版消息只保存在当前浏览器。</p>${list.length?`<form id="share-character-form" data-thread="${esc(threadId)}"><div class="character-picker">${list.map(c=>`<label><input type="checkbox" name="characterId" value="${esc(c.id)}"><span>${esc(c.name)} · ${esc(c.characterName)} <small>${c.visibility==='private'?'私密：仅本次分享给会话对象':'公开卡'}</small></span></label>`).join('')}</div><label class="remember-choice"><input type="checkbox" name="confirm" required>确认把所选人设内容分享给当前会话对象</label><div class="form-actions"><button class="btn quiet" type="button" data-modal-back>取消</button><button class="btn" type="submit">发送选中的人设卡（仅本机）</button></div></form>`:'<p>还没有人设卡，请先在“我的→人设卡”创建。</p><button class="btn quiet" data-new-character>新建人设卡</button>'}`)
})}
loadImages=async function(){await baseLoadImages();const all=[...characterCards.flatMap(characterMedia),...conversations.flatMap(t=>t.messages.flatMap(m=>m.characterSnapshot?characterMedia(m.characterSnapshot):[]))];if(!all.length)return;try{const db=await getImageDb();await Promise.all(all.map(im=>new Promise(resolve=>{const r=db.transaction('images').objectStore('images').get(im.id);r.onsuccess=()=>{if(r.result&&!imageUrls.has(im.id))imageUrls.set(im.id,URL.createObjectURL(r.result));resolve()};r.onerror=resolve})));render()}catch{toast('部分人设图片无法读取，请检查本机存储。')}};

requestForm=function(id,previous={}){ensureIdentity(()=>{
 baseRequestForm(id,previous);const w=writers.find(w=>w.id===id),form=$('#request-form');if(!form||!w)return;draft.clientId=meId;draft.serviceUnit=w.priceUnit;draft.isWriting=w.priceUnit==='千字';const context=document.createElement('p');context.className='identity-summary';context.textContent='咨询业务：'+offerTitle(w);form.prepend(context);
 if(w.priceUnit!=='千字'){$('#modal-body h2').textContent='咨询 '+offerTitle(w);form.querySelector('[name=genre]').closest('label').firstChild.textContent='业务类型／补充信息';form.querySelector('[name=requirements]').closest('label').firstChild.textContent='具体服务需求';form.querySelector('[name=deadline]').closest('label').firstChild.textContent='期望完成日期';const qty=form.querySelector('[name=words]');qty.closest('label').firstChild.textContent='预计服务数量（'+w.priceUnit+'）';qty.min='1';qty.step='1';qty.value=previous.words||1;qty.oninput=()=>{$('#estimate').textContent=w.price?`按 ${w.price}元／${w.priceUnit} 起估算约 ¥${+qty.value*w.price}；实际价格由双方确认。`:'价格需双方沟通。'};qty.oninput();form.querySelector('[name=budget]').value=previous.budget||w.price||''}
})};
previewRequest=function(form){const extra={clientId:draft.clientId,serviceUnit:draft.serviceUnit,isWriting:draft.isWriting};basePreviewRequest(form);Object.assign(draft,extra);if(!draft.isWriting){for(const dt of $('#modal-body').querySelectorAll('dt'))if(dt.textContent==='预计字数'){dt.textContent='服务数量';dt.nextElementSibling.textContent=draft.words+' '+draft.serviceUnit}}};
reviewForm=function(){toast('请从已完成的订单进入合作评价。')};
function cooperationReviewForm(orderId,role){const r=requireReviewOrder(orderId,role);if(!r){toast('仅已完成且尚未评价的订单可以填写合作评价。');return}const w=writers.find(w=>w.id===r.writerId),targetId=role==='writer'?r.clientId:w?.ownerId;if(!targetId)return;
 const ds=role==='writer'?['沟通友好','需求清楚','反馈及时','尊重边界','履行约定']:reviewDimensions;
 openModal('已完成订单 · 合作评价',`<h2>${role==='writer'?'文手评价单主':'单主评价文手'}：${esc(member(targetId)?.name||'合作方')}</h2><p class="subtle">关联“${esc(r.title)}”的本机模拟完成记录。没有星级或总分，每方每笔订单只能评价一次；未公开合作关系时，作者显示为匿名合作方。本版可切换演示双方身份。</p><form id="cooperation-review-form" data-order-id="${esc(orderId)}" data-role="${role}"><fieldset class="review-options"><legend>选择实际符合的体验（可跳过）</legend>${ds.map(d=>`<label><input type="checkbox" name="dimension" value="${d}">${d}</label>`).join('')}</fieldset><label class="field">用自己的话说说<textarea name="text" maxlength="2000" placeholder="可以说喜欢的地方、沟通体验或遇到的问题。标签与文字至少填一项。"></textarea></label><div class="form-actions"><button type="button" class="btn quiet" data-modal-back>返回订单</button><button class="btn" type="submit">保存订单合作评价（本机）</button></div></form>`)
}
const baseCompleteOrder=completeOrder;
completeOrder=function(id,closeDemand=false,remember=false){const r=requests.find(r=>r.id===id&&r.acceptedAt&&!r.completedAt&&!r.failedAt);if(!r)return;r.deliveredAt=iso(Date.now());baseCompleteOrder(id,closeDemand,remember)};
renderRequests=function(){
 $('#request-list').innerHTML=requests.length?[...requests].reverse().map(r=>{const w=writers.find(w=>w.id===r.writerId);return `<article class="request-card" data-order-id="${esc(r.id)}"><span class="tag">${r.failedAt?'模拟已结束 · 未交稿':r.completedAt?'模拟交易已完成':r.acceptedAt?'模拟进行中':'模拟已提交 · 尚未接单'}</span><h3>${esc(r.title)}</h3><p>${esc(w?ownerOf(w).name+' · '+offerTitle(w):'已移除业务')} · ${esc(r.words)}${r.isWriting===false?' '+esc(r.serviceUnit||'次'):' 字'} · 预算上限 ¥${esc(r.budget)}</p><p class="subtle">约定日期 ${esc(r.deadline)} · ${esc(r.requirements)}</p>${r.demandId?`<p class="linked-demand">关联需求：${esc(demands.find(d=>d.id===r.demandId)?.title||'已移除')}</p>`:''}<p class="subtle">本机模拟，未付款、未真实发送或核验交付。</p>${r.completedAt?`<label class="remember-choice"><input type="checkbox" data-public-order="${esc(r.id)}" ${r.publicCollaboration?'checked':''}>在双方主页公开这次合作关系（本机模拟）</label><div class="order-review-actions">${['client','writer'].map(role=>`<button class="btn quiet" data-cooperation-order="${esc(r.id)}" data-review-role="${role}" ${requireReviewOrder(r.id,role)?'':'disabled'}>${role==='writer'?'文手评价单主':'单主评价文手'}${cooperationReviews.some(x=>x.orderId===r.id&&x.role===role)?' · 已评价':''}</button>`).join('')}</div>`:r.failedAt?'':!r.acceptedAt?`<button class="btn quiet" data-accept-order="${esc(r.id)}">模拟确认接单与交期</button>`:`<div class="order-review-actions"><button class="btn" data-deliver-order="${esc(r.id)}">模拟确认交付并完成交易</button><button class="btn quiet" data-accept-order="${esc(r.id)}">调整约定交期</button><button class="text-btn" data-fail-order="${esc(r.id)}">模拟未交稿结束</button></div>`}</article>`}).join(''):`<div class="empty"><h3>还没有模拟订单</h3><p>先从业务橱窗沟通，再填写模拟委托。完成之后才会出现合作评价入口。</p><button class="btn" data-view="discover">去发现橱窗</button></div>`;
};
function acceptOrderForm(id){const r=requests.find(r=>r.id===id&&!r.completedAt&&!r.failedAt);if(!r)return;openModal('模拟订单 · 确认接单与交期',`<h2>${r.acceptedAt?'调整约定交期':'确认这次接单'}</h2><p>${esc(r.title)}</p><form id="accept-order-form" data-order-id="${esc(id)}"><label class="field">双方约定交付日期<input name="deadline" type="date" required value="${esc(r.deadline)}"></label><p class="subtle">这一步演示双方确认接单和交期；后续准时率按确认的交期与交付时间计算。没有真实通知或交付。</p><div class="form-actions"><button class="btn quiet" type="button" data-modal-back>返回</button><button class="btn" type="submit">确认模拟接单</button></div></form>`)}

renderMine=function(){
 baseRenderMine();const p=myMember();$('#mine-view .mine-header h1').textContent=p.name?p.name+'的文间':'建立你的个人资料';
 $('#mine-view .mine-header p').textContent=p.bio||'还没有填写自我介绍，可以在这里编辑资料。';
 $('#mine-profile-details').innerHTML=`<div class="mine-identity-meta"><span>账户名：${esc(p.accountName||'尚未设置')}</span><span>${p.penName?'笔名：'+esc(p.penName):'笔名：沿用账户名'}</span></div><p class="mine-online-hours">常用在线时段：${esc(p.onlineHours||'未填写')}</p>${p.showActivity&&p.lastActiveAt?`<p class="mine-online-hours">最近活跃 ${formatTime(p.lastActiveAt)} · 本机记录</p>`:''}`;
 if(mineSection==='profile')$('#mine-content').innerHTML=`<div class="mine-quick-links"><button data-mine="characters"><span>人设卡库</span><small>保存人物资料，约稿直接选用</small><b aria-hidden="true">↗</b></button><button data-mine="published"><span>我的业务橱窗</span><small>用同一份资料，展示不同业务</small><b aria-hidden="true">↗</b></button><button data-mine="demands"><span>我的约稿需求</span><small>查看推荐、捞捞和办结</small><b aria-hidden="true">↗</b></button></div><section class="personal-presence"><div class="section-top"><div><h2>我的公开展示</h2><p>业务材料分别属于每个橱窗。</p></div><button class="btn quiet" data-publish-kind="writer">＋ 新橱窗</button></div><div class="member-offers">${writers.filter(w=>w.ownerId===meId&&!w.deletedAt).map(w=>cardHtml(w,'member')).join('')||'<p class="subtle">还没有发布业务橱窗。</p>'}</div><p class="subtle">${publicCharacterCards(meId).length} 张公开人设卡 · 私密人设卡在卡库中管理</p></section>${statsHtml(meId)}${cooperationHtml(meId)}`;
 if(mineSection==='history'){$('#mine-content').innerHTML=browsingHistory.length?'<div class="section-top"><h2>橱窗浏览历史</h2><button class="text-btn" id="clear-browsing">清空浏览历史</button></div><div class="history-list">'+browsingHistory.map(h=>{const w=writers.find(w=>w.id===h.id);return !w?'':w.deletedAt?'<div class="history-row"><span class="subtle">这份橱窗已删除</span></div>':`<button class="history-row" data-profile="${esc(w.id)}"><span class="avatar">${esc(ownerOf(w).name[0]||'文')}</span><span><strong>${esc(offerTitle(w))}</strong><small>${esc(ownerOf(w).name)}</small></span><time>${new Date(h.at).toLocaleDateString('zh-CN')}</time><span>再看一次 ↗</span></button>`}).join('')+'</div>':emptyMine('还没有浏览历史',appSettings.recordBrowsing?'打开一个业务橱窗后会记录在这里。':'浏览历史保存已关闭，可在设置重新开启。')}
 if(mineSection==='characters')characterLibrary();
 if(mineSection==='published'){$('#mine-content').innerHTML=`<div class="section-top"><div><h2>我的业务橱窗</h2><p>同一套个人资料，可以发布多个业务橱窗。</p></div><button class="btn" data-publish-kind="writer">＋ 发布新橱窗</button></div><div class="card-grid">${writers.filter(w=>w.ownerId===meId&&!w.deletedAt).map(w=>cardHtml(w,'mine')).join('')}</div>`}
 if(mineSection==='reviews'){$('#mine-content').innerHTML='<h2>我的合作评价</h2>'+cooperationReviews.filter(r=>r.authorId===meId||r.targetId===meId).map(r=>`<article class="request-card"><span class="tag">已完成本机订单 · ${r.role==='client'?'单主评价文手':'文手评价单主'}</span><h3>${esc(member(r.authorId)?.name)} → ${esc(member(r.targetId)?.name)}</h3><div class="tags">${r.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div><p>${esc(r.text)}</p></article>`).join('')+'<p class="subtle">从“我的订单”中已完成的订单进入评价。原版本未关联订单的模拟评价保留在下方历史记录，不作为合作证明。</p>'+Object.entries(localReviews).flatMap(([id,list])=>list.map(r=>`<details class="legacy-review"><summary>旧版未关联订单评价 · ${esc(writers.find(w=>w.id===id)?.name||'文手')}</summary><p>${esc(r.text)}</p><div class="tags">${(r.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div></details>`)).join('')}
};
render=function(){refreshFilterOptions();baseRender();updateIdentityEntry();const list=sortedWriters();$('#empty h3').textContent=searchNotice||'暂时没有符合条件的橱窗';$('#empty p').textContent=searchNotice?'调整上方提示的条件，或重置筛选继续浏览。':'可以减少一个筛选条件，或换一个关键词。';$('#result-count').textContent=`${list.length} 个橱窗 · ${new Set(list.map(w=>w.ownerId)).size} 位文手`;$('#list-caption').textContent='先看业务橱窗与例文，再了解个人主页与合作记录。'};
renderSettings=function(){baseRenderSettings();const section=document.createElement('section');section.className='settings-card';section.innerHTML=`<h2>个人资料与人设卡隐私</h2><button class="btn quiet" data-edit-identity>编辑笔名、自我介绍与在线时段</button><p class="subtle">最近活跃时间由本人选择是否公开；没有接入实时在线状态。私密人设卡不出现在公开主页和需求中，向私聊分享时单独确认。真实账号权限尚未接入，本版只演示当前浏览器内的流程。</p>${characterCards.filter(c=>c.ownerId===meId&&c.deletedAt).map(c=>`<div class="deleted-row"><span><strong>${esc(c.name)}</strong><small>已删除人设卡</small></span><button class="btn quiet" data-restore-character="${esc(c.id)}">恢复人设卡</button></div>`).join('')}`;$('#settings-content').prepend(section)};
deleteContent=function(kind,id){const item=(kind==='writer'?writers:demands).find(x=>x.id===id);if(!item||!(kind==='writer'?item.ownerId===meId:item.mine))return;item.deletedAt=iso(Date.now());compare.delete(id);persist();exitModal();render();toast('已从展示中移除；聊天与订单保留，可在设置恢复。')};
function touchIdentity(){if(myMember()?.name)myMember().lastActiveAt=iso(Date.now())}
function openLibrary(){exitModal();mineSection='characters';setView('mine')}

document.addEventListener('input',e=>{if(e.target.id==='character-search'){characterQuery=e.target.value;const q=characterQuery.toLowerCase();$('#character-library-list').innerHTML=characterLibraryItems(characterCards.filter(c=>c.ownerId===meId&&!c.deletedAt&&[c.name,c.characterName,c.bio].join(' ').toLowerCase().includes(q)))}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.publicOrder){const r=requests.find(r=>r.id===t.dataset.publicOrder&&r.completedAt);if(r){r.publicCollaboration=t.checked;persist()}}});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.hasAttribute('data-modal-back')){closeModal();return}
 if(t.hasAttribute('data-cancel-identity')){finishIdentity(false);return}
 if(t.hasAttribute('data-open-mine')){if(myMember()?.name)openMyPage();else beginIdentity(openMyPage);return}
 if(t.hasAttribute('data-discover-writers')){discoveryKind='writers';setView('discover');$('#feed').scrollIntoView({block:'start',behavior:'auto'});return}
 if(t.hasAttribute('data-edit-identity')){identityForm();return}
 if(t.dataset.member){memberPage(t.dataset.member);return}
 if(t.dataset.editOffer){offerForm(t.dataset.editOffer);return}
 if(t.dataset.offerComments){commentsPage(t.dataset.offerComments);return}
 if(t.hasAttribute('data-open-character-library')){openLibrary();return}
 if(t.hasAttribute('data-new-character')){characterForm();return}
 if(t.dataset.editCharacter){characterForm(t.dataset.editCharacter);return}
 if(t.dataset.ownCharacter){characterDetail(t.dataset.ownCharacter);return}
 if(t.dataset.publicCharacter){characterDetail(t.dataset.publicCharacter,true);return}
 if(t.dataset.characterImage){const u=imageUrls.get(t.dataset.characterImage);if(u)openModal('人设卡原图',`<img class="original-image" src="${u}" alt="人设卡原图">`);return}
 if(t.dataset.deleteCharacter){const c=characterCards.find(c=>c.id===t.dataset.deleteCharacter&&c.ownerId===meId);if(c)openModal('删除人设卡',`<h2>移除“${esc(c.name)}”？</h2><p>从卡库、公开主页和需求展示中移除。已有私聊快照保留，可以在设置恢复卡片。</p><div class="form-actions"><button class="btn quiet" data-modal-back>取消</button><button class="btn" data-confirm-delete-character="${esc(c.id)}">确认移除人设卡</button></div>`);return}
 if(t.dataset.confirmDeleteCharacter){const c=characterCards.find(c=>c.id===t.dataset.confirmDeleteCharacter&&c.ownerId===meId);if(c){c.deletedAt=iso(Date.now());persist();openLibrary();toast('人设卡已移除，可在设置恢复。')}return}
 if(t.dataset.restoreCharacter){const c=characterCards.find(c=>c.id===t.dataset.restoreCharacter&&c.ownerId===meId);if(c){delete c.deletedAt;persist();renderSettings();toast('人设卡已恢复，原可见范围保持不变。')}return}
 if(t.dataset.shareCharacterThread){shareCharacterForm(t.dataset.shareCharacterThread);return}
 if(t.dataset.acceptOrder){acceptOrderForm(t.dataset.acceptOrder);return}
 if(t.dataset.deliverOrder){const r=requests.find(r=>r.id===t.dataset.deliverOrder&&r.acceptedAt&&!r.completedAt&&!r.failedAt);if(r)askCompleteOrder(r.id);return}
 if(t.dataset.failOrder){const r=requests.find(r=>r.id===t.dataset.failOrder&&r.acceptedAt&&!r.completedAt&&!r.failedAt);if(r)openModal('模拟未交稿结束',`<h2>确认这笔订单未交稿结束？</h2><p>这是一条演示记录，将作为未完成的已结束订单计入本机演示完稿率，不产生退款或赔付。</p><div class="form-actions"><button class="btn quiet" data-modal-back>返回</button><button class="btn" data-confirm-fail-order="${esc(r.id)}">确认模拟未交稿结束</button></div>`);return}
 if(t.dataset.confirmFailOrder){const r=requests.find(r=>r.id===t.dataset.confirmFailOrder&&r.acceptedAt&&!r.completedAt&&!r.failedAt);if(r){r.failedAt=iso(Date.now());persist();exitModal();mineSection='orders';setView('mine')}return}
 if(t.dataset.cooperationOrder){cooperationReviewForm(t.dataset.cooperationOrder,t.dataset.reviewRole);return}
});
document.addEventListener('submit',async e=>{
 const form=e.target;if(!['identity-form','offer-form','offer-comment-form','character-form','community-demand-form','share-character-form','cooperation-review-form','accept-order-form','chat-form'].includes(form.id))return;
 if(form.id==='chat-form'){touchIdentity();persist();return}e.preventDefault();const data=Object.fromEntries(new FormData(form));
 if(form.id==='identity-form'){
  const p=myMember(),old={...p};if(!data.accountName.trim()){$('#identity-status').textContent='请填写账户名。';return}const submit=form.querySelector('[type=submit]');submit.disabled=true;Object.assign(p,{accountName:data.accountName.trim(),penName:data.penName.trim(),name:data.penName.trim()||data.accountName.trim(),bio:data.bio.trim(),onlineHours:data.onlineHours.trim(),showActivity:!!data.showActivity,lastActiveAt:iso(Date.now())});syncIdentityNames();if(!persist()){Object.assign(p,old);syncIdentityNames();$('#identity-status').textContent='资料尚未保存，请保留输入并重试。';submit.disabled=false;return}render();finishIdentity(true);toast('个人资料已保存，之后发布直接复用。');return;
 }
 if(form.id==='offer-form'){
  const files=[...$('#offer-images').files],old=writers.find(w=>w.id===form.dataset.offerId&&w.ownerId===meId);if(!myMember().name)return;
  try{validateUploads(files);if(!files.length&&!old?.images?.length&&!data.sample.trim())throw Error('请上传已有业务展示图，或粘贴文字材料。');const submit=form.querySelector('[type=submit]');submit.disabled=true;$('#offer-status').textContent='正在保存原图与橱窗……';const images=files.length?await saveImages(files):old?.images||[];const oldSnapshot=old?{...old}:null;const w={...(old||{}),id:old?.id||uniqueId('local'),ownerId:meId,createdAt:old?.createdAt||iso(Date.now()),updatedAt:iso(Date.now()),name:myMember().name,title:data.title.trim(),service:data.service.trim()||'文字创作',genre:(data.topics||'').split(/[、,，]/).map(x=>x.trim()).filter(Boolean),style:(data.styles||'').split(/[、,，]/).map(x=>x.trim()).filter(Boolean),limits:data.boundaries?.trim()||'',availabilityNote:data.availabilityNote?.trim()||'',description:data.description.trim(),scope:data.description.trim(),price:data.price?+data.price:null,priceUnit:data.priceUnit,priceRows:data.priceTable===undefined?(old?.priceRows||[]):parsePriceTable(data.priceTable),hours:data.hours?+data.hours:null,days:data.hours?+data.hours/24:null,available:data.available==='yes',isNew:!!myMember().isNew,images,samples:data.sample.trim()?[{title:'文字材料',text:data.sample.trim()}]:[]};if(old)Object.assign(old,w);else writers.push(w);touchIdentity();if(!persist()){if(old)Object.assign(old,oldSnapshot);else writers.pop();submit.disabled=false;return}exitModal();render();profile(w.id);toast('橱窗已保存，个人资料无需重复填写。')}catch(error){const s=$('#offer-status');if(s)s.textContent=error.message||'本机图片保存失败，请重试或减少图片。';const b=form.querySelector('[type=submit]');b.disabled=false}return;
 }
 if(form.id==='offer-comment-form'){
  const text=data.text.trim();if(!text)return;if(!myMember()?.name){beginIdentity();return}const offerId=form.dataset.offerId;ensureIdentity(()=>{offerComments.push({id:uniqueId('comment'),offerId,authorId:meId,text,createdAt:iso(Date.now())});touchIdentity();if(persist())replaceModal(()=>commentsPage(offerId));else offerComments.pop()});return;
 }
 if(form.id==='character-form'){
  const previous=characterCards.find(c=>c.id===form.dataset.characterId&&c.ownerId===meId),portraits=[...$('#character-portrait').files],refs=[...$('#character-references').files],button=form.querySelector('[type=submit]');
  try{validateUploads(portraits,1);validateUploads(refs);button.disabled=true;$('#character-status').textContent='正在保存人设卡与原图……';const portrait=portraits.length?await saveImages(portraits):previous?.portrait||[],references=refs.length?await saveImages(refs):previous?.references||[];const c={...(previous||{}),id:previous?.id||uniqueId('character'),ownerId:meId,name:data.name.trim(),characterName:data.characterName.trim(),bio:data.bio.trim(),visibility:data.visibility==='public'?'public':'private',portrait,references,updatedAt:iso(Date.now())};if(!c.name||!c.characterName)throw Error('请填写卡库名称和角色姓名。');const old=previous?{...previous}:null;if(previous)Object.assign(previous,c);else characterCards.push(c);touchIdentity();if(!persist()){if(previous)Object.assign(previous,old);else characterCards.pop();button.disabled=false;return}openLibrary();toast('人设卡已保存，可继续新建多张。')}catch(error){$('#character-status').textContent=error.message||'图片保存失败，请重试。';button.disabled=false}return;
 }
 if(form.id==='community-demand-form'){
  if(!myMember().name)return;if(data.budgetMin&&data.budgetMax&&+data.budgetMin>+data.budgetMax){toast('最低预算高于最高预算，请调整。');return}const now=iso(Date.now()),selected=new Set(new FormData(form).getAll('characterId')),d={id:uniqueId('d-local'),ownerId:meId,title:data.title.trim(),author:myMember().name,description:data.description.trim(),words:data.words?+data.words:null,budgetMin:data.budgetMin?+data.budgetMin:null,budgetMax:data.budgetMax?+data.budgetMax:null,deadline:data.deadline,publishedAt:now,displayAt:now,bumpReason:null,mine:true,proposals:[],characterIds:publicCharacterCards(meId).filter(c=>selected.has(c.id)).map(c=>c.id)};demands.push(d);touchIdentity();if(!persist()){demands.pop();return}exitModal();render();demandDetail(d.id);toast('需求已保存，使用的是个人资料中的称呼。');return;
 }
 if(form.id==='share-character-form'){
  const t=conversations.find(t=>t.id===form.dataset.thread),selected=new Set(new FormData(form).getAll('characterId')),cards=characterCards.filter(c=>c.ownerId===meId&&!c.deletedAt&&selected.has(c.id));if(!t||!cards.length||!data.confirm){toast('请选择人设卡并确认本次分享。');return}const oldLength=t.messages.length;for(const c of cards)t.messages.push({sender:t.role,text:'发送了人设卡',at:iso(Date.now()),characterSnapshot:characterSnapshot(c),privateShare:c.visibility==='private'});t.updatedAt=iso(Date.now());touchIdentity();if(!persist()){t.messages.splice(oldLength);return}closeModal();replaceModal(()=>renderChat(t.id));toast('所选人设快照已加入本机会话。');return;
 }
 if(form.id==='cooperation-review-form'){
  const role=form.dataset.role,r=requireReviewOrder(form.dataset.orderId,role);if(!r)return;const tags=new FormData(form).getAll('dimension'),text=data.text.trim();if(!tags.length&&!text){toast('至少选择一项体验或填写文字。');return}const w=writers.find(w=>w.id===r.writerId),targetId=role==='writer'?r.clientId:w?.ownerId,authorId=role==='writer'?w?.ownerId:r.clientId;if(!targetId||!authorId)return;cooperationReviews.push({id:uniqueId('cooperation-review'),orderId:r.id,role,targetId,authorId,tags,text,createdAt:iso(Date.now())});touchIdentity();if(!persist()){cooperationReviews.pop();return}exitModal();mineSection='orders';setView('mine');toast('已关联完成订单保存评价；没有生成总分或星级。');return;
 }
 if(form.id==='accept-order-form'){
  const r=requests.find(r=>r.id===form.dataset.orderId&&!r.completedAt&&!r.failedAt);if(!r)return;if(r.acceptedAt&&r.deadline!==data.deadline)(r.deadlineChanges??=[]).push({from:r.deadline,to:data.deadline,at:iso(Date.now())});r.acceptedAt=r.acceptedAt||iso(Date.now());r.deadline=data.deadline;touchIdentity();persist();exitModal();mineSection='orders';setView('mine');toast('已记录本机模拟接单与约定交期。');return;
 }
});

const oldReset=reset;
reset=function(){$('#pricing-scope').value='all';for(const id of ['service-filter','genre-filter','style-filter'])$('#'+id).value='';oldReset()};
for(const id of ['service-filter','genre-filter','style-filter'])$('#'+id).onchange=render;
$('#pricing-scope').onchange=render;$('#reset').onclick=$('#empty-reset').onclick=reset;
$('#compare-open').onclick=()=>showCompare();
const oldClearData=$('#clear-data').onclick;
$('#clear-data').onclick=()=>{oldClearData();const confirm=$('#confirm-clear').onclick;$('#confirm-clear').onclick=async()=>{characterCards=[];offerComments=[];cooperationReviews=[];memberProfiles=[];characterQuery='';abandonIdentity();await confirm();try{localStorage.removeItem('wenjian-demo-v1')}catch{}migrateCommunity();persist();render()}};

migrateCommunity();for(const seed of seedWriters){const p=member('member-'+seed.id);if(p)p.bio='示例账号 · 名著片段仅作阅读演示'}
mineSection='profile';render();loadImages();persist();
