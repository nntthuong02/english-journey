# 10 — Quy trình AI: Claude điều phối, Codex thiết kế, Antigravity code

> Dựa theo cách làm ở `G:\Workspace\VanLinhTienDao` (docs/19, docs/24, prompts/figma/REVIEW_FIX_TEMPLATE.md).
> Claude **chỉ** lập kế hoạch, giao việc, review. Codex và Antigravity làm xong thì **báo lại** bằng file report, Claude review rồi giao bước tiếp.

## 1. Vai trò

| Vai | Ai | Ghi được | Không được |
|---|---|---|---|
| Owner | người dùng | mọi thứ; duyệt cổng | — |
| Lead / Reviewer | Claude Code | `docs/`, `prompts/`, `reviews/*-claude-review-*`, `HANDOFF.md`, `DECISIONS.md`, `tools/` | code app, ghi Figma, asset production, ghi APPROVED |
| Designer + Image + Content | Codex (CLI `codex exec`) | Figma file được giao, `design/`, `assets-src/`, `public/img/`, `public/audio/`, `data/`, report | `src/`, cấu hình build |
| Frontend | Antigravity (CLI `antigravity-ide chat` hoặc giao qua IDE) | `src/`, `tests/`, cấu hình build, `public/` trừ img/audio, report | Figma, `data/`, asset |

Kỹ năng tham chiếu cho Codex khi thiết kế:
- Figma: `G:\Workspace\Skill_Design\AGENTS.md`, `G:\Workspace\Skill_Design\docs\AI-FIGMA.md`, skill `figma-use`, `figma-generate-design`, `figma-generate-library` (trong `G:\Workspace\Skill_Design\skills\figma-official\skills\`, nếu thư mục trống thì dùng bản skill có sẵn trong môi trường Codex).
- Kết nối/ghi Figma: `G:\Workspace\Skill\AI_Agent_Dev_Android\.agents\skills\figma-connect-and-design\SKILL.md` (+ `references/`).
- Ảnh: `docs/05_ASSET_PIPELINE.md` (quy tắc sprite sheet lấy từ skill `apk-rebuild-compose` và `reskin-prompt-workflow`).

## 2. Vòng làm việc của một task

```
Claude: viết prompts/batches/<TASK>.md  ──►  kiểm tra HANDOFF: writer = NONE
   ▼
Claude: giao qua CLI (chạy nền)  ──►  Codex/Antigravity làm
   ▼
Agent xong: ghi reviews/<TASK>-report.md (dòng 1 = STATUS: …), thêm dòng HANDOFF, trả writer NONE
   ▼
Claude nhận tín hiệu (process kết thúc / file report xuất hiện)
   ▼
Claude review → reviews/<TASK>-claude-review-r<n>.md (PASS / CHANGES_REQUESTED / BLOCKED)
   ├─ CHANGES_REQUESTED → giao prompt sửa (chỉ lỗi P0/P1) → vòng r<n+1>
   └─ PASS → báo Owner (bảng tiến độ + "Bạn cần xem") → task tiếp theo / cổng duyệt
```

Mỗi lúc chỉ **một** lần chạy ghi Figma. Codex và Antigravity được chạy song song khi phạm vi ghi không chồng nhau (vd Codex làm DS02, Antigravity làm FE01).

## 3. Giao việc cho Codex qua CLI (Windows)

Codex CLI đi kèm app Codex (không có trong PATH). Đã kiểm tra ngày 04/12/2026: `codex-cli 0.173.0-alpha.4.1`, "Logged in using ChatGPT".

```bash
# Bash (Git Bash) — Claude chạy với run_in_background để được báo khi xong
ROOT="G:/Workspace/html/English"
CODEX="$(powershell -NoProfile -Command "Join-Path (Get-AppxPackage OpenAI.Codex).InstallLocation 'app\resources\codex.exe'" | tr -d '\r')"
mkdir -p "$ROOT/runs" && [ -f "$ROOT/runs/.gitignore" ] || echo '*' > "$ROOT/runs/.gitignore"
# lưu khối ```text của prompts/batches/<TASK>.md vào runs/<TASK>-prompt.txt, rồi:
"$CODEX" exec -C "$ROOT" --skip-git-repo-check -s workspace-write \
  -c sandbox_workspace_write.network_access=true \
  -c 'mcp_servers.Figma.tools.use_figma.approval_mode="approve"' \
  -o "$ROOT/runs/<TASK>-last.txt" - < "$ROOT/runs/<TASK>-prompt.txt" > "$ROOT/runs/<TASK>.log" 2>&1
```

- Task cần tạo ảnh: kiểm tra tên tool tạo ảnh trong phiên Codex. Nếu bị chặn vì "requires approval", thêm `-c` approval tương ứng cho tool đó (như VanLinhTienDao). Không dùng cờ `--dangerously-bypass-*`.
- Figma MCP trên Windows đăng nhập riêng: `"$CODEX" mcp login Figma` (Owner chạy một lần, tài khoản có quyền Edit file).
- Chọn model/độ suy luận khi cần: `-m <model> -c model_reasoning_effort=high`.
- Khi có git: thêm `--worktree` hoặc làm trên branch `design/<TASK>`.
- Đính ảnh tham chiếu: `-i <file.png>`.

## 4. Giao việc cho Antigravity

**Cách A — Antigravity CLI `agy` (mặc định).** Đã kiểm tra 05/12/2026: `agy 1.5.24` tại `%LOCALAPPDATA%gyingy.exe`, đã đăng nhập. `agy -p` chạy một yêu cầu rồi thoát, nên Claude chạy nền và được báo khi xong.

```bash
AGY="$LOCALAPPDATA/agy/bin/agy.exe"
cd "G:/Workspace/html/English"
"$AGY" --mode accept-edits --settings '{"permissions":{"allow":["command(*)"]}}' -p "$(cat runs/<TASK>-prompt.txt)" < /dev/null > runs/<TASK>.log 2>&1
```

- `--mode accept-edits` cho tạo/sửa file. Lệnh shell (npm, node…) **bị từ chối** ở chế độ headless nếu chưa có rule `permissions.allow` trong settings (vd `command(npm)`). Owner đã đồng ý (D-015): truyền rule theo phiên bằng `--settings`. Không dùng `--dangerously-skip-permissions`.
- Chọn model: `--model <id>` (`agy models`), `--effort`.
- Tín hiệu xong: process kết thúc **và** có `reviews/<TASK>-report.md`.
- Gemini CLI không dùng được với tài khoản cá nhân (Google yêu cầu chuyển sang Antigravity).

**Cách A2 — IDE (dự phòng).** `antigravity-ide chat -m agent` chỉ mở phiên trong IDE rồi trả về ngay; chờ file report.

**Cách B — MCP.** Nếu Owner cấu hình Antigravity nhận việc qua MCP (vd một MCP server dùng chung để nhận task), Claude gửi đúng nội dung prompt đó. Tín hiệu xong vẫn là file report. Cách B chỉ dùng khi đã kiểm tra chạy được ở P01.

**Cách C — thủ công.** Owner copy khối prompt dán vào Antigravity. Tín hiệu xong như trên.

## 5. Review (Claude)

1. Đọc `runs/<TASK>-last.txt` (Codex), `reviews/<TASK>-report.md`, dòng mới trong HANDOFF.
2. Kiểm tra bằng chứng thật:
   - **Figma:** mở từng PNG export (ghép contact sheet bằng PIL nếu nhiều). PNG không mở được là lỗi P0.
   - **Ảnh:** chạy lại `py -I tools/sprite_slicer.py preview …` và xem bằng mắt. Đếm số file so với manifest.
   - **Code:** chạy lại `npm run lint && npm run test && npm run build`. Với màn UI, chụp màn bằng Playwright 1280×800 và đặt cạnh PNG Figma.
   - **Data:** chạy validate và đếm số lượng; đọc mẫu 10% nội dung tiếng Anh.
3. Ghi `reviews/<TASK>-claude-review-r<n>.md` theo `prompts/REVIEW_TEMPLATE.md`: kết luận, bảng lỗi P0/P1/P2, mục **"Bạn cần xem"** (link Figma `https://www.figma.com/design/<fileKey>/?node-id=<a-b>`, đường dẫn PNG), khối **prompt sửa**.
4. Chỉ bắt sửa P0/P1. P2 ghi nợ, gom vào cuối batch.
5. Thêm dòng HANDOFF. Báo Owner bằng bảng tiến độ:

| Nhóm | Đã làm | Claude PASS | Owner duyệt | Đang sửa | Chưa làm | % |
|---|---|---|---|---|---|---|

## 6. Quy tắc

- Không ghi APPROVED thay Owner. Không commit/push khi Owner chưa bảo.
- Agent ghi `STOPPED` (làm không được theo cách đã giao): Claude đổi cách tiếp cận, không giao lại y nguyên.
- Hết hạn mức tạo ảnh, Figma bị chặn quyền, hoặc Antigravity không phản hồi sau 2 giờ: dừng và báo Owner.
- Prompt luôn có: task ID, file đọc trước, phạm vi ghi, AC, bằng chứng cần nộp, mẫu report, câu "giữ nguyên thay đổi chưa commit, không stash/reset, không xoá file người khác".
- Máy phải thức và phiên Claude Code phải mở để nhận tín hiệu.

## 7. Câu lệnh Owner dùng ở session Claude mới

> Đọc CLAUDE.md, docs/10_AI_WORKFLOW.md và HANDOFF.md, rồi tiếp tục điều phối: giao task tiếp theo trong docs/08_BACKLOG.md và review kết quả.
