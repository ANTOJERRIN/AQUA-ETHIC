const crypto = require('crypto');
const blockchainConfig = require("../config/blockchain");

class BlockchainService {
  constructor() {
    this.web3 = blockchainConfig.web3;
    this.contract = blockchainConfig.getContract();
    this.account = blockchainConfig.account;
    this.privateKey = blockchainConfig.privateKey;
    this.mockBlockCounter = 108420;
    this.mockRegistry = new Map(); // dataHash -> record
    console.log("⛓️ BlockchainService ready (Hybrid Mode: Live Web3 + Resilient Mock Fallback)");
  }

  async storeHash(deviceId, dataHash, timestamp) {
    // If contract and valid private key/account are configured, attempt real blockchain write
    if (
      this.contract && 
      this.account && 
      this.account !== '0x0000000000000000000000000000000000000000' &&
      this.privateKey &&
      this.privateKey !== '0x0000000000000000000000000000000000000000000000000000000000000000'
    ) {
      try {
        console.log("⛓️ Storing on REAL blockchain RPC: " + dataHash);
        const tx = this.contract.methods.storeReading(deviceId, dataHash, timestamp);
        const gasEstimate = await tx.estimateGas({ from: this.account });
        const gasPrice = await this.web3.eth.getGasPrice();

        const signedTx = await this.web3.eth.accounts.signTransaction(
          {
            to: blockchainConfig.contractAddress,
            data: tx.encodeABI(),
            gas: gasEstimate,
            gasPrice: gasPrice,
            from: this.account,
            nonce: await this.web3.eth.getTransactionCount(this.account),
          },
          this.privateKey,
        );

        const receipt = await this.web3.eth.sendSignedTransaction(signedTx.rawTransaction);
        console.log("✅ Real blockchain TX: " + receipt.transactionHash);
        return {
          txHash: receipt.transactionHash,
          blockNumber: Number(receipt.blockNumber),
          verified: true,
        };
      } catch (error) {
        console.warn("⚠️ Real RPC transaction skipped, using simulated blockchain record:", error.message);
      }
    }

    // High-fidelity simulation mode (ensures web app runs 100% reliably)
    this.mockBlockCounter += 1;
    const simulatedTxHash = '0x' + crypto.createHash('sha256').update(`${deviceId}-${dataHash}-${timestamp}-${Date.now()}`).digest('hex');
    const record = {
      txHash: simulatedTxHash,
      blockNumber: this.mockBlockCounter,
      deviceId,
      dataHash,
      timestamp,
    };
    this.mockRegistry.set(dataHash, record);

    console.log(`⛓️ [Blockchain Simulator] Stored hash ${dataHash.slice(0, 14)}... Block #${record.blockNumber} (TX: ${simulatedTxHash.slice(0, 16)}...)`);
    return {
      txHash: simulatedTxHash,
      blockNumber: record.blockNumber,
      verified: false,
    };
  }

  async verifyHash(dataHash) {
    let source = 'unconfigured';
    if (this.contract && blockchainConfig.contractAddress !== '0x0000000000000000000000000000000000000000') {
      try {
        console.log("Verifying on RPC: " + dataHash);
        const result = await this.contract.methods.verifyReading(dataHash).call();
        source = 'blockchain';
        if (result?.exists) {
          return {
            exists: result.exists,
            verified: result.verified === true,
            source,
            deviceId: result.deviceId,
            timestamp: String(result.timestamp),
            validator: result.validator,
          };
        }
      } catch (error) {
        source = 'unavailable';
      }
    }

    // A simulated receipt cannot establish that a hash was verified on-chain.
    const local = this.mockRegistry.get(dataHash);
    if (local) {
      return {
        exists: true,
        verified: false,
        source: 'simulated',
        deviceId: local.deviceId,
        timestamp: local.timestamp,
        txHash: local.txHash,
        blockNumber: local.blockNumber,
      };
    }

    return { exists: false, verified: false, source };
  }
}

module.exports = new BlockchainService();
