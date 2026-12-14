/**
 * 接管为预览的扩展名（不含点号，大小写不敏感），决定 manifest content_scripts 的匹配模式。
 * 其中 `.txt` / `.text` / `.log` 属于纯文本（见 PLAIN_TEXT_EXTENSIONS），默认不做 Markdown 解析。
 */
export const MARKDOWN_EXTENSIONS = [
  'md',
  'markdown',
  'mdown',
  'mkdn',
  'mkd',
  'mdwn',
  'mdtxt',
  'mdtext',
  'mdx',
  'txt',
  'text',
  'log',
] as const;

/**
 * 纯文本扩展名：这些文件没有 Markdown 语义（构建日志、导出的 txt 等），
 * 默认按「纯文本」显示，保留原始换行与缩进；用户可在工具栏切换为 Markdown 渲染。
 */
export const PLAIN_TEXT_EXTENSIONS = ['txt', 'text', 'log'] as const;

/** 取 URL 路径上的扩展名（小写、不含点号），没有扩展名时返回空串。 */
export function urlExtension(rawUrl: string): string {
  try {
    const { pathname } = new URL(rawUrl);
    const last = pathname.split('/').filter(Boolean).pop() ?? '';
    const dot = last.lastIndexOf('.');
    return dot > 0 ? last.slice(dot + 1).toLowerCase() : '';
  } catch {
    return '';
  }
}

/** URL 是否指向纯文本文件（依据扩展名，不看响应类型：raw 的 .md 也是 text/plain）。 */
export function isPlainTextUrl(rawUrl: string): boolean {
  const ext = urlExtension(rawUrl);
  return (PLAIN_TEXT_EXTENSIONS as readonly string[]).includes(ext);
}

/**
 * 生成渲染器 content script 的 URL 匹配模式。
 * 匹配模式对路径大小写敏感，且带 query 的地址需要单独的 `?*` 变体，因此逐个扩展名展开。
 */
export function getMarkdownMatchPatterns(): string[] {
  const patterns: string[] = [];
  for (const ext of MARKDOWN_EXTENSIONS) {
    for (const name of [ext, ext.toUpperCase()]) {
      patterns.push(
        `*://*/*.${name}`,
        `*://*/*.${name}?*`,
        `file://*/*.${name}`,
        `file://*/*.${name}?*`,
      );
    }
  }
  return patterns;
}
