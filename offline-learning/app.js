(() => {
  "use strict";

  const STORAGE_KEY = "codex-desktop-learning-v1";
  const lessonRoot = document.getElementById("lessonRoot");
  const lessonNav = document.getElementById("lessonNav");
  const progressText = document.getElementById("progressText");
  const mobileProgress = document.getElementById("mobileProgress");
  const progressBar = document.getElementById("progressBar");
  const progressTrack = document.getElementById("progressTrack");
  const progressHint = document.getElementById("progressHint");
  const topProgress = document.getElementById("topProgress");
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const menuButton = document.getElementById("menuButton");
  const resetProgress = document.getElementById("resetProgress");
  const toast = document.getElementById("toast");

  const promptBox = (text) => `
    <div class="prompt-box">
      <button class="copy-button" type="button" data-action="copy">复制</button>
      <span class="copy-text">${text}</span>
    </div>
  `;

  const auditCell = (label, content) =>
    `<td data-label="${label}">${content}</td>`;

  const lessons = [
    {
      id: "overview",
      number: "01",
      title: "从 Vibe Coding 到 Agentic Engineering",
      subtitle:
        "先建立整张知识地图：目标、上下文、角色、方法、能力与验证如何组成一个可靠系统。",
      readTime: "6 分钟",
      tags: ["思维模型", "桌面端通用"],
      body: `
        <p class="lead">这套最佳实践的核心，不是收集更多提示词，而是从“我描述结果，再凭感觉继续修”，走向“我设计一套让 Agent 稳定完成任务的工作系统”。</p>

        <div class="concept-grid">
          <article class="info-card">
            <span class="card-label">Vibe Coding</span>
            <h3>提示驱动</h3>
            <p>描述想要什么，接受输出，再根据感觉继续修正。反馈主要发生在模型回答之后。</p>
          </article>
          <article class="info-card">
            <span class="card-label">Agentic Engineering</span>
            <h3>系统驱动</h3>
            <p>先定义目标、边界、工具、分工和完成标准，再让 Agent 在执行与验证之间循环。</p>
          </article>
        </div>

        <h2>五个概念，各自回答一个问题</h2>
        <div class="simple-table-wrap">
          <table>
            <thead><tr><th>概念</th><th>它回答的问题</th><th>可以怎样理解</th></tr></thead>
            <tbody>
              <tr><td><code>AGENTS.md</code></td><td>这个项目里什么长期有效？</td><td>团队制度与项目地图</td></tr>
              <tr><td>Agent</td><td>谁负责完成工作？</td><td>有独立上下文的执行者</td></tr>
              <tr><td>Skill</td><td>这类任务怎样稳定完成？</td><td>可复用的标准作业程序</td></tr>
              <tr><td>Command</td><td>怎样快速启动动作或模式？</td><td>快捷键或流程入口</td></tr>
              <tr><td>MCP / 工具</td><td>Agent 能访问和操作什么？</td><td>能力与连接器</td></tr>
            </tbody>
          </table>
        </div>

        <div class="callout">
          <span class="callout-title">关键边界</span>
          <p><strong>说明不等于强制。</strong> <code>AGENTS.md</code> 告诉 Agent 应当怎么做；权限系统决定它实际能不能做；测试和 CI 决定结果能否交付。</p>
        </div>

        <h2>三类可迁移性</h2>
        <ul>
          <li><strong>可以直接复用：</strong>项目约束写法、Skill 目录、模板与资源、验证闭环。</li>
          <li><strong>需要重新连接：</strong>MCP、外部应用、桌面端多 Agent 与本地执行能力。</li>
          <li><strong>明确偏 CLI：</strong>启动参数、Profile 选择、<code>codex exec</code>、CI Action 和特定 Hook 配置。</li>
        </ul>

        <div class="task-card">
          <h2>桌面端练习</h2>
          <p>先不要修改项目。让 Codex 用自己的话说明：</p>
          ${promptBox(
            "请只用当前对话解释，不读取文件，也不调用工具：AGENTS.md、Agent、Skill、Command、MCP 各回答什么问题？请用一个“生成天气卡片”的例子说明它们怎样协作。"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>你能说出：Skill 规定步骤，Agent 承担独立任务，工具提供能力，权限限制动作；绝对化的文字规则不能替代权限和测试。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q1",
          type: "single",
          prompt: "团队要求“提交前必须运行测试”。下面哪种组合最可靠？",
          options: [
            "只在 AGENTS.md 中加粗提醒",
            "写进 AGENTS.md，同时由 CI 检查是否通过",
            "只在每次对话中口头提醒",
            "把要求命名为 Command"
          ],
          answer: 1,
          explanation:
            "AGENTS.md 能表达约定，CI 才能形成不能绕过的检查。规范与机制应组合使用。"
        }
      ]
    },
    {
      id: "agents-md",
      number: "02",
      title: "AGENTS.md：项目契约，不是提示词仓库",
      subtitle:
        "让刚进入仓库的 Agent 快速知道项目是什么、关键入口在哪里、哪些边界不能越过。",
      readTime: "5 分钟",
      tags: ["长期上下文", "需改写 CLI 表述"],
      body: `
        <p>好的 <code>AGENTS.md</code> 不是越长越安全。它应该短小、稳定、可验证，并且只保存进入项目时必须知道的上下文。</p>

        <h2>它适合记录什么</h2>
        <div class="concept-grid">
          <article class="info-card">
            <h3>项目地图</h3>
            <p>项目目的、整体架构、关键目录、入口文档和术语。</p>
          </article>
          <article class="info-card">
            <h3>工程约定</h3>
            <p>提交方式、内容规范、兼容性要求和验证方法。</p>
          </article>
        </div>

        <h2>它不应该承担什么</h2>
        <ul>
          <li>一次性的当前任务要求。</li>
          <li>完整的多步骤工作流，这类内容更适合 Skill。</li>
          <li>已经由测试、权限或 CI 强制执行的规则。</li>
          <li>从代码和配置中可以直接推导的大段事实。</li>
        </ul>

        <div class="callout warning">
          <span class="callout-title">最重要的误解</span>
          <p><code>AGENTS.md</code> 是强指令，不是强制机制。“绝不发布”不会让发布工具失效。真正可靠的防线是工具未启用、凭据不可用、审批必须通过或发布流程设有硬校验。</p>
        </div>

        <p>这个仓库要求根目录的 <code>AGENTS.md</code> 保持短小，并采用“一个文件一个提交”等清晰约定。这些做法可以迁移；文件里关于 <code>codex --profile</code>、<code>/skills</code>、<code>/hooks</code> 和 <code>$CODEX_HOME</code> 的说明则应按目标界面改写。</p>

        <div class="task-card">
          <h2>桌面端练习</h2>
          <p>在仓库中打开项目，只读审查当前文件：</p>
          ${promptBox(
            "请读取根目录 AGENTS.md，不要修改文件。把它分成四类：项目导航、长期工程约定、应由机器强制的规则、更适合放进 Skill 的具体流程。每类举一个例子，并指出所有明确依赖 Codex CLI 的句子。"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>你能区分“规则要求”与“机器保证”，并能指出哪些内容属于导航、约定或流程。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q2",
          type: "boolean",
          prompt: "只要在 AGENTS.md 里写“绝不发布”，就能可靠阻止 Agent 使用已经启用的发布工具。",
          options: ["正确", "错误"],
          answer: 1,
          explanation:
            "不能。规则影响决策，权限、凭据、审批和强制检查才能提供可靠边界。"
        }
      ]
    },
    {
      id: "skills",
      number: "03",
      title: "Skill：把可重复工作写成可复用流程",
      subtitle:
        "Skill 的核心不是更长的提示词，而是明确的触发条件、执行步骤和交付标准。",
      readTime: "6 分钟",
      tags: ["SKILL.md", "渐进式披露"],
      body: `
        <p class="lead">Skill 回答的是：<strong>遇到某类任务时，应该怎样稳定地完成它？</strong></p>

        <h2>一个 Skill 的常见组成</h2>
        <div class="concept-grid">
          <article class="info-card">
            <span class="card-label">入口</span>
            <h3><code>SKILL.md</code></h3>
            <p>名称、触发描述和核心步骤。模型通常先看到元数据，选中后才读取全文。</p>
          </article>
          <article class="info-card">
            <span class="card-label">按需资源</span>
            <h3>References · Assets · Scripts</h3>
            <p>详细资料、模板资源与需要确定性执行的脚本，不必一次全部载入。</p>
          </article>
        </div>

        <h2>description 是触发面</h2>
        <p>好的描述先说明什么时候应该使用，再补充它能完成什么。例如：</p>
        <div class="quote">当对话中已经提供城市、温度、单位和获取时间时，生成可追溯的天气卡片并写入指定目录。</div>
        <p>这比单独写“创建 SVG 天气卡片”更容易帮助模型区分相近任务。</p>

        <h2>Skill 不负责授权</h2>
        <p>Skill 可以规定“写入前先确认”，但它不能创造 GitHub 连接、文件权限或发布授权。缺少能力时，修改 Skill 文字没有作用；正确行为是报告缺少的工具或运行时。</p>

        <div class="task-card">
          <h2>桌面端练习</h2>
          <p>先不要触发天气 Skill，只阅读文件并分析：</p>
          ${promptBox(
            "请只阅读 .agents/skills/weather-svg-creator/SKILL.md，不要修改文件、联网或执行脚本，也不要开始制作卡片。回答：name 是什么？description 主要写用途还是触发条件？需要哪些输入和输出？输入缺失时怎样处理？哪些文字属于触发信息，哪些属于执行步骤？"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>你能指出该 Skill 的 description 更偏用途说明，尚未明确表达“何时触发”；正文才是选中后的执行流程。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q3",
          type: "single",
          prompt: "Skill 的 description 最优先应该帮助模型判断什么？",
          options: [
            "实现代码有多复杂",
            "什么时候应该触发这个 Skill",
            "作者姓名和版本号",
            "文件一共有多少行"
          ],
          answer: 1,
          explanation:
            "description 是隐式触发的首要信号。先写清何时使用，再补充用途和结果。"
        },
        {
          id: "q4",
          type: "boolean",
          prompt: "Skill 可以通过修改说明文字，为 Agent 新增 MCP 访问权限。",
          options: ["正确", "错误"],
          answer: 1,
          explanation:
            "Skill 只是指令，不是权限系统。能力来自已连接的工具，权限由运行环境和授权策略控制。"
        }
      ]
    },
    {
      id: "commands",
      number: "04",
      title: "Command：入口很短，能力不在这里",
      subtitle:
        "先分清产品内置命令、普通提示模板和真正需要封装的 Skill。",
      readTime: "4 分钟",
      tags: ["触发入口", "CLI 差异明显"],
      body: `
        <p>Command 的主要作用是快速触发一个模式或一段常用输入。它并不天然包含按需加载、模板、脚本和验收规范。</p>

        <h2>三层区分</h2>
        <div class="concept-grid three">
          <article class="info-card">
            <h3>内置命令</h3>
            <p>由产品提供。例如在支持的界面中切换计划模式。</p>
          </article>
          <article class="info-card">
            <h3>普通提示模板</h3>
            <p>保存一段常用自然语言，适合简单、开放的小任务。</p>
          </article>
          <article class="info-card">
            <h3>Skill</h3>
            <p>适合固定步骤、输入输出、分支、模板和基准检查。</p>
          </article>
        </div>

        <p>如果一个“快捷命令”已经包含十个步骤、两个模板和输出检查，更合适的迁移方式是把它做成 Skill，而不是继续依赖某个客户端特有的命令文件。</p>

        <div class="callout">
          <span class="callout-title">迁移原则</span>
          <p>保留原来的意图和任务文本；入口是否重写，要看桌面端是否提供对应模式或 Skill 调用方式。</p>
        </div>

        <div class="task-card">
          <h2>桌面端练习</h2>
          <p>请判断下面四项主要属于什么，并解释理由：</p>
          ${promptBox(
            "请只分析，不要创建文件：1. 切换计划模式；2. “把这段文字改得更简洁”；3. 读取数据后按固定模板生成报告；4. 禁止写入工作区外目录。四项分别主要属于内置入口、普通提示、Skill 还是权限控制？"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>第 1 项是入口，第 2 项普通提示即可，第 3 项需要 Skill，第 4 项必须由权限机制保证。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q5",
          type: "single",
          prompt: "一段快捷入口包含十步流程、两个模板和一项输出检查。桌面端最合理的迁移目标是什么？",
          options: [
            "继续做成一个更长的命令名称",
            "拆成四个彩色的命令按钮",
            "迁移为 Skill，并在需要时由入口触发",
            "把全部内容写进 AGENTS.md"
          ],
          answer: 2,
          explanation:
            "它已经超出简单触发入口的范围，包含可复用流程和资源，更适合 Skill。"
        }
      ]
    },
    {
      id: "agents",
      number: "05",
      title: "Agent：独立执行者，而不是更长的人设",
      subtitle:
        "只把真正独立的工作分出去。Agent 的价值来自边界和独立上下文，不是角色名称。",
      readTime: "6 分钟",
      tags: ["多 Agent", "独立上下文"],
      body: `
        <p class="lead">Agent 与 Skill 不是二选一：Agent 决定由谁承担独立职责，Skill 决定这项工作怎样完成。</p>

        <h2>什么时候值得委派</h2>
        <ul>
          <li>任务可以拆成彼此独立的调查或实现。</li>
          <li>多个任务适合并行推进。</li>
          <li>独立上下文能减少互相干扰。</li>
          <li>工作不会同时修改同一个资源。</li>
          <li>需要独立审查，或需要不同的工具与权限边界。</li>
        </ul>

        <div class="callout warning">
          <span class="callout-title">并行只是收益条件</span>
          <p>并行还不够。三项审查必须彼此独立、能够单独验证，并且不能争抢同一份可写状态。</p>
        </div>

        <h2>仓库中的天气 Agent</h2>
        <p>它的职责很窄：获取迪拜温度，按调用者单位返回城市、温度、单位和时间；失败时报告，不生成报告。这里值得复用是任务契约，而不是要求所有查天气任务都必须再启动一个 Agent。</p>
        <p>如果只查询一个城市，主 Agent 直接调用工具通常更简单。天气 Agent 在这个仓库中首先承担教学展示：让 Agent → Skill 的交接关系清晰可见。</p>

        <div class="task-card">
          <h2>桌面端练习</h2>
          <p>假设要并行审查安全、性能和可维护性。先分析，不创建 Agent：</p>
          ${promptBox(
            "请分析一个只读代码审查任务：安全、性能、可维护性三项审查是否彼此独立、能否并行、是否能单独验证、是否会修改同一资源？如果必须并行，应该用一个 Agent 配三个 Skill，还是三个独立 Agent？说明两者各自适合的条件。"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>并行且互不冲突的审查可以分派给三个 Agent；每个 Agent 仍可使用自己的审查 Skill。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q6",
          type: "single",
          prompt: "下面哪项最值得拆成多个独立 Agent？",
          options: [
            "先查温度，再用结果生成卡片",
            "并行分析二十份日志，寻找不同故障根因",
            "修改一个函数里的变量名",
            "读取一个本地配置文件"
          ],
          answer: 1,
          explanation:
            "二十份日志可按独立工作流分组并行调查；前后依赖的单链任务通常不需要拆分。"
        }
      ]
    },
    {
      id: "mcp-tools",
      number: "06",
      title: "MCP 与工具：能力、用法和权限分开看",
      subtitle:
        "MCP 让 Agent 能访问外部信息或执行动作；Skill 只规定得到提示后怎样使用这些能力。",
      readTime: "5 分钟",
      tags: ["MCP", "重新连接"],
      body: `
        <p class="lead"><strong>MCP 解决“能不能访问和操作”，Skill 解决“应该怎样正确使用”，Agent 解决“谁来完成任务”。</strong></p>

        <div class="concept-grid">
          <article class="info-card">
            <span class="card-label">能力</span>
            <h3>工具 / MCP</h3>
            <p>读取 GitHub Issue、查询文档、修改问题、发送消息等实际动作。</p>
          </article>
          <article class="info-card">
            <span class="card-label">方法</span>
            <h3>Skill</h3>
            <p>何时查什么、按什么顺序查、怎样判断证据是否足够、怎样输出结果。</p>
          </article>
        </div>

        <h2>没有能力时，改提示词无效</h2>
        <p>如果天气 Skill 想读取 GitHub Issue，但环境没有启用任何 GitHub 访问方式，它不能靠修改 <code>SKILL.md</code> 获得能力。可能的方式包括 MCP 连接器、其他 GitHub 工具，或者读取公开网页；具体取决于环境。</p>

        <h2>桌面端迁移要点</h2>
        <ul>
          <li>MCP 服务本身可以复用，桌面端要重新连接、授权并核对实际暴露的工具。</li>
          <li>不能仅凭仓库中存在 <code>.codex/config.toml</code> 就认定桌面端已启用该连接。</li>
          <li>读取与写入要分开审查。写入、发布和删除通常需要更明确的确认。</li>
        </ul>

        <div class="task-card">
          <h2>桌面端练习</h2>
          <p>先做能力图，不配置连接器：</p>
          ${promptBox(
            "请为“获取迪拜实时天气并把数据制作成天气卡片”列出能力：哪些步骤需要外部读取工具，哪些步骤只需要 Skill，哪些步骤需要本地写权限？分别标明读或写、实时外部数据或本地处理。不要配置服务，也不要联网。"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>实时天气需要外部读取能力；卡片流程由 Skill 规定；写文件受工作区权限限制。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q7",
          type: "boolean",
          prompt: "只要 Skill 写得很详细，即使环境里没有任何 GitHub 工具，它也能自行读取私有 Issue。",
          options: ["正确", "错误"],
          answer: 1,
          explanation:
            "Skill 没有创造访问能力或授权的力量。环境必须先提供相应工具和权限。"
        }
      ]
    },
    {
      id: "verification",
      number: "07",
      title: "验证闭环：不要用“我说要检查”代替检查",
      subtitle:
        "把说明、能力控制和确定性检查放在正确位置，闭合执行与验收。",
      readTime: "6 分钟",
      tags: ["Hooks", "CI", "验收"],
      body: `
        <p class="lead">可靠工作不是“完成一次操作”，而是不断经过：</p>
        <div class="quote">定义完成标准 → 执行 → 检查 → 修正 → 再验证</div>

        <h2>三种不同强度的约束</h2>
        <div class="concept-grid three">
          <article class="info-card">
            <h3>上下文指导</h3>
            <p><code>AGENTS.md</code> 与 Skill 告诉 Agent 正确做法。</p>
          </article>
          <article class="info-card">
            <h3>能力控制</h3>
            <p>工具、凭据和权限决定它实际能做什么。</p>
          </article>
          <article class="info-card">
            <h3>确定性检查</h3>
            <p>测试、CI、格式检查和审批决定能否交付。</p>
          </article>
        </div>

        <h2>Hook 适合放在哪里</h2>
        <p>Hook 在特定生命周期事件自动运行程序，不依赖模型是否记得提醒。仓库用 Hook 播放声音、记录日志并注入少量会话上下文；这类本地自动化可复用其反馈思路。</p>

        <div class="callout warning">
          <span class="callout-title">不要假定配置直接跨端</span>
          <p>仓库的 <code>.codex/hooks.json</code> 和处理器按 Codex CLI v0.171.0 编写。迁移前要确认目标桌面版本是否支持相同事件、加载位置和信任机制，并检查 Python、音频设备、日志目录等运行条件。</p>
        </div>

        <h2>天气流程的验收例子</h2>
        <ul>
          <li>数据必须包含温度、单位、来源和获取时间。</li>
          <li>卡片中的数值与单位必须和输入一致。</li>
          <li>SVG 能正常解析，Markdown 中能显示卡片。</li>
          <li>实时数据不可用时停止并报告，不能编造温度。</li>
        </ul>

        <div class="task-card">
          <h2>桌面端练习</h2>
          <p>生成验收表，但先不要改文件：</p>
          ${promptBox(
            "请为天气示例制作一份只读验收表，列出每一步的输入输出、必须由程序检查的条件、需要人工确认的条件、失败时应该停止还是允许使用明确标注的示例数据，以及如何证明任务已经完成。"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>硬性条件交给确定性检查；视觉可读性等问题可由 Agent 或人判断；缺少实时数据时不能悄悄回退为伪造数据。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q8",
          type: "single",
          prompt: "团队要求 Agent 只能修改 docs/。哪项是真正阻止越界修改的机制？",
          options: [
            "在 AGENTS.md 中用粗体写“禁止”",
            "为当前任务只开放 docs/ 的写权限",
            "在 Skill 中增加三次提醒",
            "在提示词中重复五遍"
          ],
          answer: 1,
          explanation:
            "权限边界是技术约束。说明仍有价值，但不能替代强制机制。"
        }
      ]
    },
    {
      id: "context",
      number: "08",
      title: "上下文分层：共享知识不要藏在聊天记忆里",
      subtitle:
        "团队规则、重复方法、当前任务和个人偏好，应该有不同去处。",
      readTime: "5 分钟",
      tags: ["上下文", "Memory"],
      body: `
        <p>最常见的上下文问题不是“写得不够多”，而是把不同寿命、不同受众的信息全塞进同一个地方。</p>

        <div class="simple-table-wrap">
          <table>
            <thead><tr><th>上下文层</th><th>适合存放</th><th>特点</th></tr></thead>
            <tbody>
              <tr><td>仓库事实与约束</td><td><code>AGENTS.md</code>、项目文档</td><td>共享、随仓库版本化</td></tr>
              <tr><td>重复工作方法</td><td>Skill</td><td>遇到特定任务才加载</td></tr>
              <tr><td>当前任务状态</td><td>当前对话、计划、任务材料</td><td>临时，只服务本次工作</td></tr>
              <tr><td>个人偏好</td><td>桌面端个人设置或记忆</td><td>跨项目，不能代替团队文档</td></tr>
            </tbody>
          </table>
        </div>

        <h2>判断标准</h2>
        <div class="quote">别人拉取这个仓库后，能否获得完成任务所需的信息？</div>
        <p>如果不能，关键知识就不应只保存于个人聊天记录。反之，像“解释时先给结论”这样的个人偏好，也没有必要强迫所有贡献者遵守。</p>

        <h2>渐进式披露</h2>
        <p><code>AGENTS.md</code> 给地图；处理具体模块时读相关文档；Skill 平时只展示元数据，触发后再载入正文和所需资源。这样既减少无关上下文，也减少旧规则互相冲突。</p>

        <div class="task-card">
          <h2>桌面端练习</h2>
          <p>让 Codex 对四条信息归类，只分析不修改：</p>
          ${promptBox(
            "请把这四条信息分别归入个人偏好、仓库约定、当前任务状态、Skill：1. 解释时先给结论；2. 提交必须一文件一提交；3. 本周先学 Skills；4. 审查 PR 时依次检查正确性、兼容性和测试并输出固定表格。说明为什么。"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>共享的详细审查步骤应进入仓库 Skill；个人表达偏好不该成为团队规则；临时计划不应持久化进项目。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q9",
          type: "single",
          prompt: "一套详细但只在特定审查任务中使用的步骤，团队成员都应遵循。它最适合放在哪里？",
          options: [
            "每个人的个人记忆中",
            "仓库里的 Skill",
            "只放在当前聊天中",
            "只写在提交信息里"
          ],
          answer: 1,
          explanation:
            "它共享、版本化、按任务触发，正好符合 Skill 的用途。"
        }
      ]
    },
    {
      id: "weather",
      number: "09",
      title: "把天气示例改写成桌面端工作流",
      subtitle:
        "保留职责和交接，不把仓库里的 CLI 文件格式误当成桌面端运行方式。",
      readTime: "7 分钟",
      tags: ["完整示例", "Agent → Skill"],
      body: `
        <p>先不假设桌面端会自动识别 <code>.codex/agents/weather-agent.toml</code>。我们保留原示例的分工，用任务和当前可用能力重新表达。</p>

        <h2>1. 主任务定义目标与边界</h2>
        <p>目标：获取迪拜当前摄氏温度，然后用天气 Skill 制作卡片。实时数据必须包含数值、单位、来源和获取时间；失败时停止，不能生成陈旧或猜测结果。</p>

        <h2>2. 通过可用工具取得数据</h2>
        <p>实时数据需要已启用的外部访问能力。单次温度查询通常由主 Agent 直接调用工具即可；只有并行查询多城市、隔离权限或独立调查时才考虑拆出独立 Agent。</p>

        <h2>3. 检查输入</h2>
        <p>数据必须包含城市、温度、单位、来源和时间。输入不合格，不调用渲染步骤。</p>

        <h2>4. 调用天气 Skill</h2>
        <p>这一步才进入 <code>weather-svg-creator</code>。Skill 规定模板、输出文件与失败处理，Agent 不需要临时发明格式。</p>

        <h2>5. 分层验证</h2>
        <div class="concept-grid three">
          <article class="info-card"><h3>数据层</h3><p>字段完整、单位和时间正确。</p></article>
          <article class="info-card"><h3>文件层</h3><p>SVG 可解析，路径正确，没有越界写入。</p></article>
          <article class="info-card"><h3>质量层</h3><p>信息可读、排版清楚、来源可追溯。</p></article>
        </div>

        <div class="callout success">
          <span class="callout-title">桌面端入口</span>
          <p>打开仓库项目，用自然语言发起任务；需要时通过当前界面调用已发现的 Skill。仓库中 <code>codex</code>、<code>/presets</code>、TOML Agent 发现和 CLI 参数不必迁移。</p>
        </div>

        <div class="task-card">
          <h2>桌面端练习</h2>
          <p>这次先生成执行方案，不联网也不写文件：</p>
          ${promptBox(
            "请阅读天气示例，但不要修改文件、不要调用真实天气服务。把它改写成 Codex 桌面端执行方案，明确主 Agent、是否需要独立数据任务、Skill、每一步的输入输出、所需能力、失败时怎样停止，以及哪些仓库配置属于 CLI 专属内容。"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>数据获取靠工具，卡片制作靠 Skill；单城市查询无需为了“用了 Agent”而强制再拆一个 Agent。结构检查由程序负责，视觉质量可交给 Agent 或人。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q10",
          type: "boolean",
          prompt: "天气服务连接失败时，天气 Skill 可以自动编造一个合理的温度，只要在结果里注明即可。",
          options: ["正确", "错误"],
          answer: 1,
          explanation:
            "不应伪造实时数据。应明确报告失败并停止，或者由用户主动提供并标注示例数据。"
        }
      ]
    },
    {
      id: "minimum",
      number: "10",
      title: "最小但足够的机制",
      subtitle:
        "Skill 能让流程清楚，Agent 能让并行独立工作更高效；只有解决具体问题时才增加复杂度。",
      readTime: "5 分钟",
      tags: ["架构判断", "避免过度编排"],
      body: `
        <p class="lead">好的设计不是把 Agent、Skill、MCP、Hook 全部用上，而是让每一种机制只解决它最适合的问题。</p>

        <div class="simple-table-wrap">
          <table>
            <thead><tr><th>要解决的问题</th><th>首选机制</th></tr></thead>
            <tbody>
              <tr><td>调取一个外部数据</td><td>已启用的工具</td></tr>
              <tr><td>固定完成某类产物</td><td>Skill</td></tr>
              <tr><td>并行完成独立任务</td><td>多个 Agent</td></tr>
              <tr><td>防止越界操作</td><td>权限与审批</td></tr>
              <tr><td>防止遗漏必要检查</td><td>测试、CI、确定性校验</td></tr>
            </tbody>
          </table>
        </div>

        <h2>为什么仍需天气 Agent</h2>
        <p>仓库的目标是展示 Agent → Skill 编排。它需要两个角色，才能说明数据获取和结果渲染怎样交接。它也可以展示能力隔离和可替换角色，但会增加上下文与协调成本。</p>

        <div class="callout">
          <span class="callout-title">读示例的方法</span>
          <p>先看示例想证明什么，再看它在生产任务里是否必要。教学结构不是所有任务的默认结构。</p>
        </div>

        <div class="task-card">
          <h2>桌面端练习</h2>
          <p>让 Codex 重新审视天气示例：</p>
          ${promptBox(
            "请分析天气示例中哪些环节必须有独立执行者才有收益，哪些用一个 Agent 加 Skill 更简单。如果只查询一个城市，给出最小可靠流程，并指出哪些仓库设计主要是为了教学展示。"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>单城市查温度可以由主 Agent 直接调工具，再调用 Skill 渲染；只有独立性、并行、隔离或审查收益超过协调成本时才增加 Agent。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q11",
          type: "single",
          prompt: "只查询一个城市当前的温度，最小且可靠的方案更接近哪一种？",
          options: [
            "创建三个 Agent，分别查天气、写卡片和审卡片",
            "主 Agent 调已启用工具取数，再按需调用 Skill 制作卡片",
            "只在 AGENTS.md 里写天气数据",
            "安装两个 MCP 服务，即使都没有天气工具"
          ],
          answer: 1,
          explanation:
            "没有独立并行或隔离需求时，直接调用工具和一个 Skill 更简单，也更容易验证。"
        }
      ]
    },
    {
      id: "audit",
      number: "11",
      title: "Codex 桌面端迁移审计表",
      subtitle:
        "逐项分清仓库事实、平台绑定与桌面端适配建议。表格可横向阅读，手机端会自动变为逐项卡片。",
      readTime: "12 分钟",
      tags: ["完整审计", "事实与推断"],
      body: `
        <div class="callout">
          <span class="callout-title">审计口径</span>
          <p><strong>仓库事实</strong>来自项目文件；<strong>适配建议</strong>是依据依赖关系作出的保守判断。标注为 CLI 绑定，只表示该文件或入口明确面向 Codex CLI，不表示桌面端永远没有等价能力。</p>
        </div>

        <div class="pill-row">
          <span class="pill">事实与建议分开</span>
          <span class="pill">不因“有脚本”就判 CLI 专属</span>
          <span class="pill">能力可以重连，入口需要适配</span>
        </div>

        <div class="audit-table-wrap">
          <table class="audit-table">
            <thead>
              <tr>
                <th>原始示例</th>
                <th>解决的问题</th>
                <th>可复用内容 · 事实</th>
                <th>桌面端适配 · 建议</th>
                <th>明确的平台绑定 · 事实</th>
                <th>工具或权限</th>
                <th>如何验证</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                ${auditCell("原始示例", `<span class="status fact">事实</span><br /><code>AGENTS.md</code><br />长期项目上下文、架构、目录和工程约定。`)}
                ${auditCell("解决的问题", `让新 Agent 快速进入项目；统一长期规则。`)}
                ${auditCell("可复用内容", `项目定位、四套系统、关键目录、一文件一提交、文档约束。`)}
                ${auditCell("桌面端适配", `<span class="status adapt">建议</span><br />保留共享规则；把 CLI 命令、Profile、Hook 提示改成不依赖界面的表达。`)}
                ${auditCell("平台绑定", `<span class="status cli">CLI 表述</span><br />含 <code>codex</code>、<code>--profile</code>、<code>/skills</code>、<code>/hooks</code>、<code>$CODEX_HOME</code>。`)}
                ${auditCell("工具或权限", `工作区读取；基本无需外部工具。`)}
                ${auditCell("如何验证", `让 Agent 复述规则；搜索 CLI 名称；检查规则与实际权限是否一致。`)}
              </tr>
              <tr>
                ${auditCell("原始示例", `<span class="status fact">事实</span><br /><code>weather-agent.toml</code>`)}
                ${auditCell("解决的问题", `把一个单一的数据获取角色交给独立执行者并返回结果。`)}
                ${auditCell("可复用内容", `默认摄氏度、单位选择、城市、温度、单位、时间戳与失败条件。`)}
                ${auditCell("桌面端适配", `<span class="status adapt">建议</span><br />保留任务契约；按当前能力委派或由主 Agent 直接调用工具。`)}
                ${auditCell("平台绑定", `<span class="status cli">CLI 入口</span><br /><code>.codex/agents/*.toml</code> 与命名调用；<code>curl</code> 只是环境依赖。`)}
                ${auditCell("工具或权限", `访问 Open-Meteo 的网络与 HTTP 工具；不得写业务文件。`)}
                ${auditCell("如何验证", `检查字段和时区；模拟超时与缺失；确认失败时不生成报告。`)}
              </tr>
              <tr>
                ${auditCell("原始示例", `<span class="status fact">事实</span><br />天气 SVG Skill`)}
                ${auditCell("解决的问题", `把可靠的天气输入转成固定卡片与报告。`)}
                ${auditCell("可复用内容", `输入契约、SVG 模板、输出路径、不修改给定数据、失败时不覆盖旧文件。`)}
                ${auditCell("桌面端适配", `<span class="status adapt">建议</span><br />保留整个 Skill 目录；通过当前界面触发，并允许写目标目录。`)}
                ${auditCell("平台绑定", `<span class="status fact">基本无绑定</span><br />Skill 文件本身没有 CLI 命令；入口语法因界面而异。`)}
                ${auditCell("工具或权限", `读取对话输入；创建目录并覆盖两个输出文件。`)}
                ${auditCell("如何验证", `用固定数据核对数值、单位、时间；解析 SVG；输入缺失时核对旧文件哈希。`)}
              </tr>
              <tr>
                ${auditCell("原始示例", `<span class="status fact">事实</span><br /><code>.codex/config.toml</code> 中的 Context7 MCP`)}
                ${auditCell("解决的问题", `为团队共享文档查询能力。`)}
                ${auditCell("可复用内容", `Context7 服务包、启动参数、共享集成思路。`)}
                ${auditCell("桌面端适配", `<span class="status adapt">重连</span><br />在桌面端 MCP/插件入口重新连接、授权并核对工具。`)}
                ${auditCell("平台绑定", `<span class="status cli">CLI 配置</span><br /><code>[mcp_servers.context7]</code>；<code>npx …@latest</code> 依赖 Node 与网络。`)}
                ${auditCell("工具或权限", `启动本地进程、访问 npm 和服务；信任第三方 MCP。`)}
                ${auditCell("如何验证", `检查实际连接与工具清单；禁用不需要的写工具；固定可复现版本。`)}
              </tr>
              <tr>
                ${auditCell("原始示例", `<span class="status fact">事实</span><br />Hooks 配置与 Python 处理器`)}
                ${auditCell("解决的问题", `在生命周期事件播放声音、记录日志、注入上下文。`)}
                ${auditCell("可复用内容", `事件反馈、短超时、路径穿越检查、可禁用配置和审计记录。`)}
                ${auditCell("桌面端适配", `<span class="status adapt">条件复用</span><br />确认桌面支持同等事件和信任机制；否则改用内置通知与 CI 校验。`)}
                ${auditCell("平台绑定", `<span class="status cli">版本绑定</span><br />按 CLI v0.171 编写；命令使用 <code>python3</code>，音频实现含系统命令。`)}
                ${auditCell("工具或权限", `每事件执行本地代码、写日志、读声音、播放音频、向模型注入文本。`)}
                ${auditCell("如何验证", `只读审查命令；验证解释器和事件 schema；隔离副本中关闭声音与日志测试。`)}
              </tr>
              <tr>
                ${auditCell("原始示例", `<span class="status fact">事实</span><br />三份 Profile`)}
                ${auditCell("解决的问题", `切换只读审查、日常开发和可信任务权限。`)}
                ${auditCell("可复用内容", `最小权限分层与审批意图。`)}
                ${auditCell("桌面端适配", `<span class="status adapt">重建设置</span><br />用桌面端当前权限与审批控制表达；不要默认相同 TOML 会生效。`)}
                ${auditCell("平台绑定", `<span class="status cli">CLI 专属入口</span><br /><code>$CODEX_HOME/&lt;name&gt;.config.toml</code> 与 <code>codex --profile</code>。`)}
                ${auditCell("工具或权限", `文件、网络与审批策略。Profile 文件本身不是保证。`)}
                ${auditCell("如何验证", `查看有效权限；在受控目录验证越界写入被拒绝；确认网络与工具另有控制。`)}
              </tr>
              <tr>
                ${auditCell("原始示例", `<span class="status fact">事实</span><br />CI 配置与 GitHub Actions`)}
                ${auditCell("解决的问题", `自动审查 PR 与分析测试失败。`)}
                ${auditCell("可复用内容", `隔离 Codex Home、只读沙箱、固定版本、禁用 Web/Hooks/Memories、最小仓库权限。`)}
                ${auditCell("桌面端适配", `<span class="status adapt">保留 CI</span><br />这是事件驱动的自动化流程，无需强迁到桌面交互。`)}
                ${auditCell("平台绑定", `<span class="status cli">CI 专用</span><br /><code>codex-action</code>、<code>--ephemeral</code>、GitHub Runner、Secrets 与 Ubuntu shell。`)}
                ${auditCell("工具或权限", `GitHub Actions、模型 API 凭据、代码检出与网络；仓库只读。`)}
                ${auditCell("如何验证", `固定 Action 版本；密钥不打印；检查只写 Runner 与 Job Summary；失败路径必须退出失败。`)}
              </tr>
              <tr>
                ${auditCell("原始示例", `<span class="status fact">事实</span><br />Memories 指南`)}
                ${auditCell("解决的问题", `保留个人上下文与偏好，同时不污染团队事实。`)}
                ${auditCell("可复用内容", `共享规则留在仓库、个人偏好留在记忆、CI 禁用记忆。`)}
                ${auditCell("桌面端适配", `<span class="status adapt">使用原生设置</span><br />在桌面个人化/记忆设置中控制，不复制 CLI 存储目录。`)}
                ${auditCell("平台绑定", `<span class="status cli">CLI 控制</span><br />TOML、<code>/memories</code>、<code>$CODEX_HOME/memories[_v2]/</code>。`)}
                ${auditCell("工具或权限", `持久保存聊天信息；后台提取与外部上下文控制。`)}
                ${auditCell("如何验证", `检查启用、生成和外部上下文隔离；审查或删除记忆；确认项目事实仍在仓库中。`)}
              </tr>
              <tr>
                ${auditCell("原始示例", `<span class="status fact">事实</span><br />插件市场指南`)}
                ${auditCell("解决的问题", `注册、安装和分发可复用能力。`)}
                ${auditCell("可复用内容", `插件可组合 Skill、MCP 与 Hooks；安装前审查内容与权限。`)}
                ${auditCell("桌面端适配", `<span class="status adapt">使用桌面入口</span><br />通过当前插件浏览与信任界面安装；不要照搬缓存路径。`)}
                ${auditCell("平台绑定", `<span class="status cli">CLI 指南</span><br /><code>codex plugin marketplace …</code>、<code>--sparse</code>、<code>$CODEX_HOME</code>。`)}
                ${auditCell("工具或权限", `网络、Git/NPM；安装后可能获得 MCP 或 Hook 能力。`)}
                ${auditCell("如何验证", `核对来源和提交；审查清单、Skill、MCP、Hook；安装后确认实际启用能力。`)}
              </tr>
            </tbody>
          </table>
        </div>

        <h2>一句话结论</h2>
        <p><strong>脚本语言不决定平台绑定。</strong> Python、SVG、HTTP 和 MCP 都能跨端。真正需要判断的是：入口格式是否被当前界面识别，事件模型是否存在，运行时能否提供，权限是否足够。</p>

        <div class="task-card">
          <h2>桌面端实战</h2>
          <p>让 Codex 对仓库做只读迁移审计，并要求它区分事实与建议：</p>
          ${promptBox(
            "请只读检查本仓库，不要修改文件或连接外部服务。制作桌面端迁移审计表：原始示例、解决的问题、可复用内容、桌面端适配、明确 CLI 绑定、工具或权限、如何验证。覆盖 AGENTS.md、天气 Agent、天气 Skill、MCP、Hooks、Profiles、脚本与 CI。把文件中确认的事实和对桌面端的适配建议分开标注。"
          )}
        </div>

        <details class="checkpoint">
          <summary>完成标志</summary>
          <div class="checkpoint-content">
            <p>审计不会把“包含 Python 或 curl”直接等同于 CLI 专属；它会进一步检查入口、事件、运行时、权限和桌面端是否存在等价能力。</p>
          </div>
        </details>
      `,
      quiz: [
        {
          id: "q12",
          type: "boolean",
          prompt: "一个 Skill 包含 Python 脚本，仅凭这一点就能判定它不能在 Codex 桌面端使用。",
          options: ["正确", "错误"],
          answer: 1,
          explanation:
            "不能。需要继续检查桌面环境是否有 Python、依赖、文件权限和执行能力；脚本语言本身不是平台绑定。"
        },
        {
          id: "q13",
          type: "single",
          prompt: "迁移 Profile 示例时，最应该保留和重建的是什么？",
          options: [
            "必须保留完全相同的文件名",
            "只读、工作区写入、按需审批等权限分层意图",
            "所有 CLI 参数",
            "旧缓存目录"
          ],
          answer: 1,
          explanation:
            "配置入口会随客户端变化，权限分层和最小授权原则才是应迁移的核心。"
        }
      ]
    }
  ];

  function loadState() {
    const empty = { completed: [], correct: [] };
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!parsed || typeof parsed !== "object") return empty;
      return {
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        correct: Array.isArray(parsed.correct) ? parsed.correct : []
      };
    } catch {
      return empty;
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast("当前浏览器不允许保存本地进度");
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      toast.classList.remove("show");
    }, 2200);
  }

  function currentLessonIndex() {
    const id = window.location.hash.replace(/^#lesson-/, "");
    const found = lessons.findIndex((lesson) => lesson.id === id);
    return found >= 0 ? found : 0;
  }

  function renderNav() {
    lessonNav.innerHTML = lessons
      .map((lesson, index) => {
        const complete = state.completed.includes(lesson.id);
        const active = index === currentLessonIndex();
        return `
          <button
            class="nav-item ${complete ? "is-complete" : ""}"
            type="button"
            data-lesson-index="${index}"
            ${active ? 'aria-current="page"' : ""}
          >
            <span class="nav-number">${lesson.number}</span>
            <span class="nav-label">${lesson.title}</span>
            <span class="nav-check" aria-label="${complete ? "已完成" : "未完成"}">✓</span>
          </button>
        `;
      })
      .join("");
  }

  function renderQuiz(lesson) {
    return lesson.quiz
      .map((question, questionIndex) => {
        const alreadyCorrect = state.correct.includes(question.id);
        const typeLabel = question.type === "boolean" ? "判断题" : "单选题";
        return `
          <article
            class="quiz-card ${alreadyCorrect ? "is-correct" : ""}"
            data-quiz-id="${question.id}"
            data-answer="${question.answer}"
          >
            <div class="quiz-meta">
              <span class="quiz-type">${typeLabel}</span>
              <span>第 ${questionIndex + 1} 题</span>
            </div>
            <h3 class="quiz-question">${question.prompt}</h3>
            <fieldset class="quiz-options">
              <legend class="sr-only" hidden>选择答案</legend>
              ${question.options
                .map(
                  (option, optionIndex) => `
                    <label class="quiz-option">
                      <input
                        type="radio"
                        name="${question.id}"
                        value="${optionIndex}"
                        ${alreadyCorrect && optionIndex === question.answer ? "checked" : ""}
                        ${alreadyCorrect ? "disabled" : ""}
                      />
                      <span class="option-marker">${String.fromCharCode(65 + optionIndex)}</span>
                      <span>${option}</span>
                    </label>
                  `
                )
                .join("")}
            </fieldset>
            <div class="quiz-actions">
              <button
                class="primary-button"
                type="button"
                data-action="check-quiz"
                ${alreadyCorrect ? "disabled" : ""}
              >
                检查答案
              </button>
              <button
                class="secondary-button"
                type="button"
                data-action="retry-quiz"
                ${alreadyCorrect ? "hidden" : ""}
              >
                再试一次
              </button>
            </div>
            <div
              class="quiz-feedback ${alreadyCorrect ? "success" : ""}"
              role="status"
              aria-live="polite"
            >${
              alreadyCorrect
                ? `<strong>回答正确。</strong> ${question.explanation}`
                : ""
            }</div>
          </article>
        `;
      })
      .join("");
  }

  function renderLesson(index) {
    const lesson = lessons[index];
    const previous = lessons[index - 1];
    const next = lessons[index + 1];
    const complete = state.completed.includes(lesson.id);

    lessonRoot.innerHTML = `
      <article class="lesson" data-lesson-id="${lesson.id}">
        <header class="lesson-header">
          <p class="eyebrow">第 ${lesson.number} 课 · 桌面端优先</p>
          <h1>${lesson.title}</h1>
          <p class="lesson-subtitle">${lesson.subtitle}</p>
          <div class="lesson-meta">
            <span>约 ${lesson.readTime}</span>
            ${lesson.tags.map((tag) => `<span>${tag}</span>`).join("")}
          </div>
        </header>

        <div class="lesson-body">
          ${lesson.body}
        </div>

        <section class="quiz-section" aria-labelledby="quiz-${lesson.id}">
          <div class="quiz-section-header">
            <div class="quiz-icon" aria-hidden="true">?</div>
            <div>
              <h2 id="quiz-${lesson.id}">巩固一下</h2>
              <p class="quiz-intro">先选一个答案，再看解释。答错可以重试。</p>
            </div>
          </div>
          <div class="quiz-list">
            ${renderQuiz(lesson)}
          </div>
        </section>

        <section class="lesson-complete" aria-label="课程完成状态">
          <div>
            <h2>${complete ? "这一课已经完成" : "准备好继续了吗？"}</h2>
            <p>${
              complete
                ? "进度已保存在当前浏览器，可以随时回来复习。"
                : "只有在你能够用自己的话解释核心判断时，再标记为完成。"
            }</p>
          </div>
          <button
            class="primary-button complete-button ${complete ? "is-complete" : ""}"
            type="button"
            data-action="toggle-complete"
          >
            ${complete ? "✓ 已完成" : "标记本节已学完"}
          </button>
        </section>

        <nav class="lesson-pagination" aria-label="上一课与下一课">
          ${
            previous
              ? `<a class="page-link" href="#lesson-${previous.id}">
                  <span>上一课</span><strong>← ${previous.title}</strong>
                </a>`
              : '<span class="page-link is-placeholder" aria-hidden="true"></span>'
          }
          ${
            next
              ? `<a class="page-link next" href="#lesson-${next.id}">
                  <span>下一课</span><strong>${next.title} →</strong>
                </a>`
              : '<a class="page-link next" href="#lesson-overview"><span>重新开始</span><strong>返回第一课 →</strong></a>'
          }
        </nav>
      </article>
    `;

    document.title = `${lesson.number} ${lesson.title} · Codex 桌面端学习手册`;
    renderNav();
    updateProgress();
    resetTopProgress();
  }

  function updateProgress() {
    const validCompleted = lessons.filter((lesson) =>
      state.completed.includes(lesson.id)
    ).length;
    const total = lessons.length;
    const percent = Math.round((validCompleted / total) * 100);

    progressText.textContent = `${validCompleted} / ${total}`;
    mobileProgress.textContent = `${validCompleted} / ${total}`;
    progressBar.style.width = `${percent}%`;
    progressTrack.setAttribute("aria-valuenow", String(validCompleted));

    if (validCompleted === 0) {
      progressHint.textContent = "先完成第一课，建立整张知识地图。";
    } else if (validCompleted === total) {
      progressHint.textContent = "课程已完成。可以回到任意章节复习或重做题目。";
    } else {
      const nextIndex = lessons.findIndex(
        (lesson) => !state.completed.includes(lesson.id)
      );
      progressHint.textContent = `下一站：第 ${lessons[nextIndex].number} 课，约 ${lessons[nextIndex].readTime}。`;
    }
  }

  function navigateTo(index) {
    const bounded = Math.max(0, Math.min(index, lessons.length - 1));
    const targetHash = `#lesson-${lessons[bounded].id}`;
    closeSidebar();
    if (window.location.hash === targetHash) {
      renderLesson(bounded);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.location.hash = targetHash;
    }
  }

  function openSidebar() {
    sidebar.classList.add("is-open");
    sidebarBackdrop.hidden = false;
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "关闭课程目录");
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    sidebar.classList.remove("is-open");
    sidebarBackdrop.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "打开课程目录");
    document.body.style.overflow = "";
  }

  function toggleComplete() {
    const index = currentLessonIndex();
    const lesson = lessons[index];
    const completed = state.completed.includes(lesson.id);

    if (completed) {
      state.completed = state.completed.filter((id) => id !== lesson.id);
      saveState();
      showToast("已取消本节的完成标记");
    } else {
      state.completed.push(lesson.id);
      saveState();
      showToast("已完成本节，进度已保存");
    }

    renderLesson(index);
  }

  function checkQuiz(card) {
    const selected = card.querySelector('input[type="radio"]:checked');
    const feedback = card.querySelector(".quiz-feedback");
    const retryButton = card.querySelector('[data-action="retry-quiz"]');

    if (!selected) {
      feedback.className = "quiz-feedback error";
      feedback.textContent = "请先选择一个答案，再检查结果。";
      return;
    }

    const quizId = card.dataset.quizId;
    const answer = Number(card.dataset.answer);
    const chosen = Number(selected.value);
    const currentLesson = lessons[currentLessonIndex()];
    const question = currentLesson.quiz.find((item) => item.id === quizId);

    if (chosen === answer) {
      card.classList.remove("is-incorrect");
      card.classList.add("is-correct");
      feedback.className = "quiz-feedback success";
      feedback.innerHTML = `<strong>回答正确。</strong> ${question.explanation}`;
      card.querySelector('[data-action="check-quiz"]').disabled = true;
      retryButton.hidden = true;
      card
        .querySelectorAll('input[type="radio"]')
        .forEach((input) => (input.disabled = true));

      if (!state.correct.includes(quizId)) {
        state.correct.push(quizId);
        saveState();
      }
    } else {
      card.classList.remove("is-correct");
      card.classList.add("is-incorrect");
      feedback.className = "quiz-feedback error";
      feedback.innerHTML = `<strong>还不对。</strong> ${question.explanation} 你可以修改选择后再试。`;
      retryButton.hidden = false;
      retryButton.textContent = "再检查一次";
    }
  }

  function resetQuiz(card) {
    card.classList.remove("is-incorrect");
    card
      .querySelectorAll('input[type="radio"]')
      .forEach((input) => (input.checked = false));
    const feedback = card.querySelector(".quiz-feedback");
    feedback.className = "quiz-feedback";
    feedback.textContent = "";
  }

  async function copyPrompt(button) {
    const text = button.parentElement.querySelector(".copy-text").innerText;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }
      button.textContent = "已复制";
      showToast("任务文本已复制");
      window.setTimeout(() => {
        button.textContent = "复制";
      }, 1500);
    } catch {
      showToast("复制失败，请手动选择文本");
    }
  }

  function resetTopProgress() {
    topProgress.style.width = "0%";
  }

  function handleScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    topProgress.style.width = `${percent}%`;
  }

  lessonNav.addEventListener("click", (event) => {
    const button = event.target.closest("[data-lesson-index]");
    if (!button) return;
    navigateTo(Number(button.dataset.lessonIndex));
  });

  lessonRoot.addEventListener("click", (event) => {
    const actionTarget = event.target.closest("[data-action]");
    if (!actionTarget) return;

    const action = actionTarget.dataset.action;
    if (action === "copy") copyPrompt(actionTarget);
    if (action === "toggle-complete") toggleComplete();

    const quizCard = actionTarget.closest(".quiz-card");
    if (!quizCard) return;
    if (action === "check-quiz") checkQuiz(quizCard);
    if (action === "retry-quiz") resetQuiz(quizCard);
  });

  menuButton.addEventListener("click", () => {
    if (sidebar.classList.contains("is-open")) closeSidebar();
    else openSidebar();
  });

  sidebarBackdrop.addEventListener("click", closeSidebar);

  resetProgress.addEventListener("click", () => {
    const confirmed = window.confirm(
      "确定重置当前浏览器中的课程完成标记和答对记录吗？"
    );
    if (!confirmed) return;
    state = { completed: [], correct: [] };
    saveState();
    renderLesson(currentLessonIndex());
    showToast("本机学习进度已重置");
  });

  window.addEventListener("hashchange", () => {
    renderLesson(currentLessonIndex());
    window.scrollTo({ top: 0, behavior: "auto" });
  });

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", handleScroll);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
      closeSidebar();
      menuButton.focus();
    }
  });

  if (!window.location.hash.startsWith("#lesson-")) {
    window.history.replaceState(null, "", "#lesson-overview");
  }

  renderLesson(currentLessonIndex());
  handleScroll();

  if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
