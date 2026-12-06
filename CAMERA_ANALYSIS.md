# Camera snapshots and vision analysis

The Fibaro MCP server returns camera snapshots to the MCP client. The client
and its selected vision-capable model are responsible for interpreting them;
the server does not run Ollama or choose the model.

## Requirements and privacy

- Configure the Fibaro connection and the camera's `ip`, `jpgPath`, username
  and password in Home Center. The default snapshot path is `/image/jpeg.cgi`.
- Use an MCP client that forwards image content to a vision-capable model.
  Clients or models without image support cannot analyze the snapshots.
- Snapshots are sent to the MCP client and may be sent to the model provider.
  Check your client's privacy settings and policies before using this feature.
  `get_home_status` captures all eligible cameras by default.

## Tools

- `analyze_camera_snapshot`: supply `device_id` and optionally `prompt`. The
  response contains camera metadata, the prompt and an image content block.
- `get_home_status`: returns home status and an image content block for each
  eligible camera, with a preceding text block identifying the camera and
  requesting a security-focused description.

The server reports which snapshots were captured, skipped or failed. A
successful capture is not an analysis: text descriptions depend on the client
and model. A single snapshot cannot establish motion.

For programmatic callers, home status now exposes `cameraSnapshots` instead of
`cameraAnalyses` and `cameraModel`. It does not contain model-generated text or
detected objects. `analyze_camera_snapshot` no longer accepts the `model`
argument; select the model in the client instead.

## Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `HOME_STATUS_CAMERA_CONCURRENCY` | Maximum concurrent snapshot requests | All eligible cameras |
| `HOME_STATUS_CAMERA_INCLUDE` | Comma-separated camera IDs to include | All eligible cameras |
| `HOME_STATUS_CAMERA_EXCLUDE` | Comma-separated camera IDs to exclude | None |

Disabled, hidden, offline and unconfigured cameras are skipped in home status.
Snapshot failures are reported per camera without preventing other snapshots
or home status from being returned.

The scripts `typescript/scripts/mcp-analyze-camera.cjs` and
`typescript/scripts/mcp-get-home-status.cjs` can inspect the MCP response, but
they do not analyze images themselves. `HOME_STATUS_TEST_TIMEOUT` controls the
home-status script's request timeout, not the server's camera timeout.

## Troubleshooting

- Verify the camera address, credentials and snapshot path if capture fails.
- An `INVALID_SNAPSHOT` error means the response was not a supported JPEG,
  PNG, GIF or WebP image.
- If an image is returned but not described, check that the MCP client passes
  image content to the selected vision-capable model.
