#!/usr/bin/env node

/**
 * Fetch camera snapshots using the MCP server
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverPath = path.resolve(__dirname, '../dist/index.js');

// MCP client implementation
class MCPClient {
  constructor() {
    this.messageId = 1;
    this.responses = new Map();
  }

  async start() {
    return new Promise((resolve, reject) => {
      this.process = spawn('node', [serverPath], {
        stdio: ['pipe', 'pipe', 'inherit'],
        env: process.env
      });

      let buffer = '';
      
      this.process.stdout.on('data', (data) => {
        buffer += data.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        lines.forEach(line => {
          if (line.trim()) {
            try {
              const message = JSON.parse(line);
              if (message.id && this.responses.has(message.id)) {
                this.responses.get(message.id)(message);
              }
            } catch (err) {
              // Ignore parse errors
            }
          }
        });
      });

      this.process.on('error', reject);
      
      // Initialize
      this.sendRequest('initialize', {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'camera-checker', version: '1.0.0' }
      }).then(() => {
        resolve();
      });
    });
  }

  sendRequest(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.messageId++;
      const request = {
        jsonrpc: '2.0',
        id,
        method,
        params
      };

      this.responses.set(id, (response) => {
        this.responses.delete(id);
        if (response.error) {
          reject(new Error(response.error.message));
        } else {
          resolve(response.result);
        }
      });

      this.process.stdin.write(JSON.stringify(request) + '\n');
      
      // Timeout after 300 seconds (5 minutes for multiple camera analysis)
      setTimeout(() => {
        if (this.responses.has(id)) {
          this.responses.delete(id);
          reject(new Error('Request timeout'));
        }
      }, 300000);
    });
  }

  async callTool(name, args) {
    return this.sendRequest('tools/call', { name, arguments: args });
  }

  close() {
    if (this.process) {
      this.process.kill();
    }
  }
}

async function main() {
  console.log('🎥 Fetching camera snapshots...\n');
  
  const client = new MCPClient();
  
  try {
    await client.start();
    console.log('✅ Connected to MCP server\n');
    
    console.log('📊 Fetching home status with camera snapshots...\n');
    const result = await client.callTool('get_home_status', {});
    if (result.isError) {
      throw new Error(result.content?.[0]?.text || 'Home status failed');
    }
    for (const part of result.content || []) {
      if (part.type === 'text') console.log(part.text);
      if (part.type === 'image') console.log(`[snapshot: ${part.mimeType}]`);
    }
    console.log('Snapshots require analysis by a vision-capable MCP client; this script does not analyze images.');
    
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  } finally {
    client.close();
  }
}

main();
