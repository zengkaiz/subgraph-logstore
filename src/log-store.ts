import { LogSaved as LogSavedEvent } from "../generated/LogStore/LogStore";
import { LogSaved } from "../generated/schema";

export function handleLogSaved(event: LogSavedEvent): void {
  let entity = new LogSaved(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  );

  entity.sender = event.params.sender;
  entity.encryptedContent = event.params.encryptedContent;
  entity.timestamp = event.params.timestamp;
  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;

  entity.save();
}
