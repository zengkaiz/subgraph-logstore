# subgraph-logstore

# Subgraph for LogStore (The Graph)

本仓库为 Web3 作业中的 **The Graph 子图工程**  
用于监听 LogStore 合约的 LogRecorded 事件，并为前端提供 GraphQL 数据查询。

注意：链上存储为 **加密后的日志**，前端负责解密。

---

# 📌 功能说明

### ✔ 监听 LogStore 的事件 LogRecorded  
将链上的 ciphertext 存储为 entity。

### ✔ 提供 GraphQL 查询  
前端可按时间排序获取加密日志。

### ✔ 日志解密在前端完成  
本子图不会也无法解密链上数据。

---

# 📦 schema.graphql 示例

```graphql
type LogRecorded @entity {
  id: ID!
  sender: Bytes!
  message: String!     # 加密后的 ciphertext
  timestamp: BigInt!
}
```

# subgraph.yaml（核心部分）

```yaml
specVersion: 0.0.5
schema:
  file: ./schema.graphql

dataSources:
  - kind: ethereum
    network: sepolia
    source:
      address: "0xYourContractAddress"
      abi: LogStore
    mapping:
      kind: ethereum/events
      language: wasm/assemblyscript
      entities:
        - LogRecorded
      abis:
        - name: LogStore
          file: ./abis/LogStore.json
      eventHandlers:
        - event: LogRecorded(indexed address,string,uint256)
          handler: handleLogRecorded
      file: ./src/mapping.ts
```

# mapping.ts（核心部分）

```ts
import { LogRecorded } from "../generated/LogStore/LogStore";
import { LogRecorded as LogEntity } from "../generated/schema";

export function handleLogRecorded(event: LogRecorded): void {
  let id = event.transaction.hash.toHex() + "-" + event.logIndex.toString();

  let entity = new LogEntity(id);
  entity.sender = event.params.sender;
  entity.message = event.params.message;  // ciphertext
  entity.timestamp = event.params.timestamp;

  entity.save();
}
```

# 部署流程
graph codegen
graph build
graph deploy --studio logstore-subgraph

部署完成后会获得 GraphQL URL，例如：
https://api.studio.thegraph.com/query/xxxx/logstore-subgraph
填入前端 .env：
VITE_SUBGRAPH_URL=https://api.studio.thegraph.com/query/xxxx/logstore-subgraph

# 整体流程
| 作业要求                 | 状态 |
| -------------------- | -- |
| The Graph 查询链上日志     | ✔  |
| 同步 Event LogRecorded | ✔  |
| 为前端提供 GraphQL 查询     | ✔  |
| 支持加密日志               | ✔  |
| React 前端读取子图数据       | ✔  |

# 注意事项

合约地址必须与 subgraph.yaml 保持一致
映射文件必须与事件签名匹配
子图只能存储密文，不能解密