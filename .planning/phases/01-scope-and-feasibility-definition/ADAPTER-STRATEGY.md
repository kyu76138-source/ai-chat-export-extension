# Platform Adapter Strategy

## Canonical Adapter Contract

Each platform adapter must:

1. Detect whether it supports the current page.
2. Extract conversation messages into the canonical export model.
3. Preserve message order.
4. Preserve content block structure where detectable.
5. Report extraction failure explicitly.

## Failure Behavior

Adapters must not silently produce empty or malformed exports.

Expected failure categories:

- `unsupported_platform`
- `conversation_not_found`
- `message_parse_failed`
- `content_block_parse_failed`
- `platform_dom_changed`

## Platform Targets

| Platform | Initial Risk | Notes |
|----------|--------------|-------|
| ChatGPT | Medium | Likely first implementation target because it is central to the product promise. |
| Gemini | Medium | Requires separate DOM fixture and adapter. |
| Doubao | High | Chinese platform markup and login state may vary. |
| Yuanbao | High | Chinese platform markup and login state may vary. |
| Wenxin Yiyan | High | Chinese platform markup and login state may vary. |
| Grok | Medium | Requires separate DOM fixture and adapter. |

## Fixture Strategy

- Use local HTML fixtures for adapter tests.
- Each platform gets at least one representative fixture.
- Fixtures should cover user messages, assistant messages, code, tables, and formula-like content when available.
- Tests should verify normalized output, not raw DOM selectors.

## Implementation Order

1. Build shared canonical model and adapter interface.
2. Build ChatGPT adapter and core export pipeline.
3. Add selection UI and Markdown/PDF export.
4. Add Gemini and Grok adapters.
5. Add Doubao, Yuanbao, and Wenxin Yiyan adapters.
6. Add Word and long-image output.
