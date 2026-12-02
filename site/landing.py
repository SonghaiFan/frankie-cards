"""Render the researched Cards editorial introduction after brand assembly."""
import hashlib
import html
import json
import re
import shutil

H = html.escape
PAPER = 'https://findresearcher.sdu.dk/ws/portalfiles/portal/196586109/Open_Access_Version.pdf'
COPY = {
 'en': {
  'hero':'A question<br>between you.',
  'intro':'Conversation cards for a shared table, a familiar friend, or a moment with yourself.',
  'pack_title':'A pack has a point of view.',
  'pack_lead':'Who is here? What are we talking about? Where does the conversation end?',
  'pack_body':'In Cards, a pack holds more than questions. It carries a language, an intended audience, an opening, themed categories and an ending. Those pieces give a collection its context before the first card is read.',
  'pack_second':'The schema makes room for a solo reflection, a conversation between partners, a family table or a group of strangers. These are contexts for writing and choosing a pack, not predictions about how people will respond.',
  'pack_schema':['Context','Categories','Questions','Close'],
  'energy_title':'Two shapes.<br>A borrowed vocabulary.',
  'energy_lead':'A rounded invitation. A pointed question.',
  'bouba_title':'Bouba / Open',
  'bouba_body':'The app uses Bouba for curiosity, detail and story. The label describes an invitation to expand an answer.',
  'kiki_title':'Kiki / Pierce',
  'kiki_body':'Kiki names a tension or contradiction. Its role in the vocabulary is to look beyond a rehearsed answer.',
  'energy_body':'The names borrow from sound-shape research: people often associate “bouba” with a round shape and “kiki” with a spiky one. Ćwiek and colleagues tested this association across speakers of 25 languages.',
  'energy_boundary':'That study concerns sounds and visual shapes. Using the names for the tone of a question is Cards’ design metaphor; it is not a validated measure of a question’s effect.',
  'paper_label':'Read the primary sound-shape study',
  'sequence_title':'The sequence can change.<br>The ending keeps its place.',
  'sequence_body':'The controller separates closing cards from other prompts and appends them after a selection is mixed. A wildcard can change the rhythm; optional reverse-side material can add context to a question.',
  'sequence_interpretation':'One way to read this structure: a pack is not only a set to sample from. It also has a close. That is an interpretation of the behaviour, rather than a claim about the author’s original intentions.',
  'source_label':'See the sequence in the source',
  'boundaries_title':'Reading, writing and drafting<br>are different things.',
  'boundaries_lead':'The implementation keeps three boundaries visible.',
  'boundaries':[
   ['Read as a guest','Built-in quick play opens a single pack. The catalogue is loaded from structured language-specific files; community topics use a separate repository.'],
   ['Write with an account','Saving a personal topic requires authentication. New topics default to private drafts. Submitting one for community review is a separate state, not an automatic publication.'],
   ['Draft with an optional provider','The topic editor can ask a chosen OpenAI-compatible service for a structured draft. Using it sends the topic and context to that provider. It is a writing tool, not a prerequisite for reading the built-in packs.']
  ],
  'sources':'Design and implementation references',
  'refs':['Pack structure','Question vocabulary','Session sequencing','Topic storage','Optional AI drafting'],
  'source_note':'The introduction is based on the current source and the cited primary study. It makes no therapeutic or relationship-outcome claim.',
 },
 'zh': {
  'hero':'把问题，<br>放在你们之间。',
  'intro':'为同桌的人、熟悉的朋友，或独处的片刻，翻开一张对话卡。',
  'pack_title':'一个卡包，也有自己的视角。',
  'pack_lead':'谁在这里？要聊什么？这段对话在哪里收尾？',
  'pack_body':'在 Cards 里，一个卡包不只是问题的集合。它包含语言、适用人群、开场、主题分类和结束语。在第一张卡片被读出之前，这些部分已经为整段对话提供了语境。',
  'pack_second':'这套结构可以承载独处时的回顾、伴侣间的交流、家庭餐桌，或一群陌生人的对话。它们是编写和选择卡包时的情境，不是对人们将如何回应的预测。',
  'pack_schema':['情境','分类','问题','收尾'],
  'energy_title':'两种形状。<br>借来的一组词。',
  'energy_lead':'圆润的邀请。尖锐的提问。',
  'bouba_title':'Bouba / 展开',
  'bouba_body':'应用用 Bouba 描述好奇、细节与故事。这个标签表达一种邀请：让回答继续展开。',
  'kiki_title':'Kiki / 刺透',
  'kiki_body':'Kiki 指向一种张力或矛盾。在这组设计词汇里，它邀请人越过已经熟悉的回答。',
  'energy_body':'名称借用了声音与形状联结的研究：人们常把 bouba 与圆润形状、kiki 与尖锐形状配对。Ćwiek 与同事在 25 种语言的使用者中检验了这一联结。',
  'energy_boundary':'那项研究讨论的是声音和视觉形状。把这组名称用于问题的表达方式，是 Cards 的设计隐喻，并不是经过验证的问题效果测量。',
  'paper_label':'阅读声音与形状研究的原文',
  'sequence_title':'顺序可以变化。<br>收尾仍留在最后。',
  'sequence_body':'控制器把结束卡与其他问题分开，在混合后的选择中将它们放到最后。特殊行动卡可以改变节奏；卡片背面的补充材料则可以为问题增加一层语境。',
  'sequence_interpretation':'可以这样理解这套结构：卡包既是一组可以抽取的内容，也有一个收尾。这是对实际行为的解读，不是在替作者追溯最初的动机。',
  'source_label':'查看源码中的顺序处理',
  'boundaries_title':'阅读、编写与草拟，<br>是不同的事。',
  'boundaries_lead':'实现中有三条清楚的边界。',
  'boundaries':[
   ['以访客身份阅读','内置卡包的快速体验可以直接开始。目录从分语言的结构化文件加载；社区话题则通过另一套数据仓库读取。'],
   ['用账号保存自己的话题','保存个人话题需要认证。新话题默认为私有草稿；提交社区审核是另一个状态，不等于自动公开。'],
   ['按需请求模型草拟','话题编辑器可以请求你选择的 OpenAI 兼容服务，生成结构化草稿。使用时，主题与相关上下文会发送给该服务。它是编写工具，不是阅读内置卡包的前提。']
  ],
  'sources':'设计与实现参考',
  'refs':['卡包结构','提问词汇','场次顺序','话题存储','可选 AI 草拟'],
  'source_note':'介绍依据当前源码与引用的原始研究编写，不宣称治疗效果或关系改善结果。',
 }
}


def redesign(repo, out):
    shutil.copy(repo/'site/landing.css', out/'landing.css')
    version=hashlib.sha256((out/'landing.css').read_bytes()).hexdigest()[:10]
    content=json.loads((repo/'site/content.json').read_text())
    cfg=json.loads((repo/'site/project.json').read_text())
    source=f'https://github.com/{cfg["repository"]}/blob/main/'
    source_paths=['src/types/ConversationGame.ts','src/i18n/locales/en.json','src/components/GameController.tsx','src/data/topics/SupabaseTopicRepository.ts','src/ai/openAiCompatible.ts']
    for path in [out/'index.html',out/'zh/index.html']:
        zh=path.parent.name=='zh';lang='zh' if zh else 'en';t=COPY[lang];c=content[lang];pre='../' if zh else './'
        page=path.read_text()
        main=re.search(r'<main\b[^>]*>.*?</main>',page,re.S)
        if not main: raise ValueError('Cards main is missing')
        rows=''.join(f'<div class="boundary"><dt>{H(a)}</dt><dd>{H(b)}</dd></div>' for a,b in t['boundaries'])
        references=''.join(f'<a href="{source+p}">{H(label)}</a>' for label,p in zip(t['refs'],source_paths))
        body=f'''<main id="main" class="shell cards-main">
<section class="opening"><div class="opening-copy"><h1>{t['hero']}</h1><p class="intro">{t['intro']}</p><a class="primary" href="{cfg['app_url']}">{H(c['open'])}<span aria-hidden="true">↗</span></a></div><figure class="opening-visual" id="screens"><img src="{pre}media/question.png" width="1468" height="1247" alt="{H(c.get('hero_alt') or (c.get('captions') or [''])[0],quote=True)}" fetchpriority="high"></figure></section>
<section class="editorial pack-story" id="cards"><span id="highlights" class="anchor"></span><span id="preview" class="anchor"></span><div class="reading"><h2>{t['pack_title']}</h2><p class="lead">{t['pack_lead']}</p><p>{t['pack_body']}</p><p>{t['pack_second']}</p></div><ol class="pack-structure" aria-label="{H(t['pack_title'])}">{''.join('<li>'+H(label)+'</li>' for label in t['pack_schema'])}</ol></section>
<section class="editorial energy-story"><div class="reading"><h2>{t['energy_title']}</h2><p class="lead">{t['energy_lead']}</p></div><div class="vocabulary"><article><h3>{t['bouba_title']}</h3><p>{t['bouba_body']}</p></article><article><h3>{t['kiki_title']}</h3><p>{t['kiki_body']}</p></article></div><div class="reading research-note"><p>{t['energy_body']}</p><p>{t['energy_boundary']}</p><a class="source-link" href="{PAPER}">{t['paper_label']} ↗</a></div></section>
<section class="editorial sequence-story"><div class="reading"><h2>{t['sequence_title']}</h2><p class="lead">{t['sequence_body']}</p><p>{t['sequence_interpretation']}</p><a class="source-link" href="{source}src/components/GameController.tsx">{t['source_label']} ↗</a></div></section>
<section class="editorial boundary-story" id="use"><div class="reading"><h2>{t['boundaries_title']}</h2><p class="lead">{t['boundaries_lead']}</p></div><dl class="boundaries">{rows}</dl><div class="reference-note" id="start"><h3>{t['sources']}</h3><nav aria-label="{H(t['sources'])}">{references}</nav><p>{t['source_note']}</p></div></section></main>'''
        page=page[:main.start()]+body+page[main.end():]
        page=page.replace('<body>','<body class="cards-editorial">',1)
        page=re.sub(r'<link rel="stylesheet" href="[^\"]*(?:brand|style)\.css[^\"]*">','',page)
        page=page.replace('</head>',f'<link rel="stylesheet" href="{pre}landing.css?v={version}"></head>')
        page=re.sub(r'<script\b[^>]*>.*?</script>','',page,flags=re.S)
        path.write_text(page)
    # Do not publish the now-unused demonstration scripts. Original assets remain in the repo.
    for name in ['demo.js','recording.js']:
        (out/name).unlink(missing_ok=True)
