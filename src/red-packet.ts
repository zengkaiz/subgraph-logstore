import { BigInt } from "@graphprotocol/graph-ts";
import {
  RedPacketCreated as RedPacketCreatedEvent,
  RedPacketClaimed as RedPacketClaimedEvent,
} from "../generated/RedPacket/RedPacket";
import {
  RedPacketCreated,
  RedPacketClaimed,
  RedPacketStats,
} from "../generated/schema";

export function handleRedPacketCreated(event: RedPacketCreatedEvent): void {
  // 创建 RedPacketCreated 实体
  let entity = new RedPacketCreated(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  );
  entity.redPacketId = event.params.redPacketId;
  entity.creator = event.params.creator;
  entity.totalAmount = event.params.totalAmount;
  entity.count = event.params.count;
  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;
  entity.save();

  // 创建 RedPacketStats 实体（用于跟踪红包状态）
  let stats = new RedPacketStats(event.params.redPacketId.toHexString());
  stats.redPacketId = event.params.redPacketId;
  stats.creator = event.params.creator;
  stats.totalAmount = event.params.totalAmount;
  stats.totalCount = event.params.count;
  stats.claimedCount = BigInt.fromI32(0); // 初始为0
  stats.remainingAmount = event.params.totalAmount;
  stats.claimers = [];
  stats.save();
}

export function handleRedPacketClaimed(event: RedPacketClaimedEvent): void {
  // 创建 RedPacketClaimed 实体
  let entity = new RedPacketClaimed(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  );
  entity.redPacketId = event.params.redPacketId;
  entity.claimer = event.params.claimer;
  entity.amount = event.params.amount;
  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;
  entity.save();

  // 更新 RedPacketStats
  let stats = RedPacketStats.load(event.params.redPacketId.toHexString());
  if (stats != null) {
    stats.claimedCount = stats.claimedCount.plus(BigInt.fromI32(1));
    stats.remainingAmount = stats.remainingAmount.minus(event.params.amount);

    // 添加领取者到数组
    let claimers = stats.claimers;
    claimers.push(event.params.claimer);
    stats.claimers = claimers;

    stats.save();
  }
}
