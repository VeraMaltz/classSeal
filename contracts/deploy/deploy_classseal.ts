import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, log } = hre.deployments;

  const d = await deploy("ClassSeal", {
    from: deployer,
    args: [],
    log: true
  });
  log(`ClassSeal deployed at ${d.address}`);
};

export default func;
func.id = "deploy_classseal";
func.tags = ["ClassSeal"];


