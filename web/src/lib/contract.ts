import { ethers } from "ethers";
import address from "../contracts/address.json";
import todoArtifact from "../contracts/Todo.json";

const SEPOLIA_CHAIN_ID = "0xAA36A7"; // hex for 11155111

export async function getContract() {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("MetaMask not detected");
  }

  const ethereum = (window as any).ethereum;

  // Ask MetaMask for access
  await ethereum.request({ method: "eth_requestAccounts" });

  // ✅ Check if connected to Sepolia
  const chainId = await ethereum.request({ method: "eth_chainId" });
  if (chainId !== SEPOLIA_CHAIN_ID) {
    try {
      // Request network switch
      await ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      });
    } catch (switchError: any) {
      // If the network is not added in MetaMask, add it
      if (switchError.code === 4902) {
        await ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: SEPOLIA_CHAIN_ID,
              chainName: "Sepolia Test Network",
              nativeCurrency: {
                name: "SepoliaETH",
                symbol: "ETH",
                decimals: 18,
              },
              rpcUrls: ["https://rpc.sepolia.org/"],
              blockExplorerUrls: ["https://sepolia.etherscan.io/"],
            },
          ],
        });
      } else {
        throw switchError;
      }
    }
  }

  // Setup provider & signer
  const provider = new ethers.BrowserProvider(ethereum);
  const signer = await provider.getSigner();

  // Return contract instance
  return new ethers.Contract(address.address, todoArtifact.abi, signer);
}
