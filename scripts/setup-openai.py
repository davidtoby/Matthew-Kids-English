"""Prompt locally without echoing; never receive API keys through chat or CLI args."""
import getpass
import os
from pathlib import Path
import re
import tempfile


def save_key(path, key):
    if not re.fullmatch(r'sk-[A-Za-z0-9_-]{16,}', key):
        raise ValueError('密钥格式不正确，请粘贴完整的 OpenAI secret key。')
    path = Path(path)
    if path.is_symlink():
        raise ValueError('拒绝写入符号链接，请检查 .env.local。')
    existing = path.read_text() if path.exists() else ''
    lines = [line for line in existing.splitlines()
             if not re.match(r'^\s*(?:export\s+)?OPENAI_API_KEY\s*=', line)]
    lines.append('OPENAI_API_KEY=' + key)
    fd, temporary = tempfile.mkstemp(prefix='.openai-key-', dir=path.parent)
    try:
        os.fchmod(fd, 0o600)
        with os.fdopen(fd, 'w') as stream:
            stream.write('\n'.join(lines) + '\n')
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def main():
    if not os.isatty(0):
        raise ValueError('请在本机交互式 Terminal 中执行 npm run openai:setup。')
    key = getpass.getpass('粘贴 OpenAI API Key（输入不会显示），按回车保存：').strip()
    save_key(Path(__file__).resolve().parent.parent / '.env.local', key)
    print('已保存至本机 .env.local（仅当前用户可读写）。未发送网络请求，尚未验证 API 权限或余额。')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyboardInterrupt, EOFError):
        print('未完成配置。请在本机终端重新运行，确认密钥格式，不要把密钥发送到聊天中。')
        raise SystemExit(1)
