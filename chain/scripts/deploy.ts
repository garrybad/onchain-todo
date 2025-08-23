import { network } from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const { ethers } = await network.connect();

// Fix __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const Todo = await ethers.getContractFactory("Todo");
  const todo = await Todo.deploy();
  await todo.waitForDeployment();

  const address = await todo.getAddress();
  console.log("✅ Todo deployed to:", address);

  // Save address & ABI for frontend
  const outDir = path.join(__dirname, "..", "out");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

  fs.writeFileSync(
    path.join(outDir, "address.json"),
    JSON.stringify({ address }, null, 2)
  );

  const artifactSrc = path.join(
    __dirname,
    "..",
    "artifacts",
    "contracts",
    "Todo.sol",
    "Todo.json"
  );
  const artifactDest = path.join(outDir, "Todo.json");

  fs.copyFileSync(artifactSrc, artifactDest);
  console.log("📦 ABI + Address exported to ./out/");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

