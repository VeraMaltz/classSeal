// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {FHE, ebool, euint64, externalEbool} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

// ClassSeal: 与 AttendanceProof 功能等价，但更换合约与方法命名
contract ClassSeal is ZamaEthereumConfig {
    struct Lesson {
        bytes32 courseId;
        address mentor;
        bytes32 policyCommitment;
        bool exists;
    }

    event LessonOpened(bytes32 indexed lessonId, bytes32 indexed courseId, address indexed mentor, bytes32 policyCommitment);
    event PresenceStamped(bytes32 indexed lessonId, address indexed learner);
    event TallyRefreshed(bytes32 indexed lessonId);

    mapping(bytes32 => Lesson) public lessons;
    mapping(bytes32 => mapping(address => ebool)) private encryptedPresence;
    mapping(bytes32 => mapping(address => bool)) private submitted; // 明文防重入
    mapping(bytes32 => euint64) private encryptedPresenceCount;

    modifier onlyMentor(bytes32 lessonId) {
        require(lessons[lessonId].exists, "Lesson not found");
        require(lessons[lessonId].mentor == msg.sender, "Not mentor");
        _;
    }

    // 原 createSession
    function openLesson(
        bytes32 lessonId,
        bytes32 courseId,
        bytes32 policyCommitment
    ) external {
        require(!lessons[lessonId].exists, "Lesson exists");
        lessons[lessonId] = Lesson({
            courseId: courseId,
            mentor: msg.sender,
            policyCommitment: policyCommitment,
            exists: true
        });

        euint64 zero = FHE.asEuint64(0);
        encryptedPresenceCount[lessonId] = zero;
        FHE.allowThis(encryptedPresenceCount[lessonId]);
        FHE.allow(encryptedPresenceCount[lessonId], msg.sender);

        emit LessonOpened(lessonId, courseId, msg.sender, policyCommitment);
    }

    // 原 submitAttendance
    function stampPresence(
        bytes32 lessonId,
        externalEbool encInArea,
        externalEbool encInTime,
        bytes calldata inputProof
    ) external {
        require(lessons[lessonId].exists, "Lesson not found");
        require(!submitted[lessonId][msg.sender], "Already submitted");

        ebool isInArea = FHE.fromExternal(encInArea, inputProof);
        ebool isInTime = FHE.fromExternal(encInTime, inputProof);
        ebool eligible = FHE.and(isInArea, isInTime);

        encryptedPresence[lessonId][msg.sender] = eligible;
        FHE.allowThis(encryptedPresence[lessonId][msg.sender]);
        FHE.allow(encryptedPresence[lessonId][msg.sender], msg.sender);
        FHE.allow(encryptedPresence[lessonId][msg.sender], address(this));

        euint64 cur = encryptedPresenceCount[lessonId];
        euint64 one = FHE.asEuint64(1);
        euint64 inc = FHE.add(cur, one);
        euint64 nextCount = FHE.select(eligible, inc, cur);
        encryptedPresenceCount[lessonId] = nextCount;
        FHE.allowThis(encryptedPresenceCount[lessonId]);
        FHE.allow(encryptedPresenceCount[lessonId], lessons[lessonId].mentor);

        submitted[lessonId][msg.sender] = true;

        emit PresenceStamped(lessonId, msg.sender);
        emit TallyRefreshed(lessonId);
    }

    // 原 myAttendance
    function mySeal(bytes32 lessonId) external view returns (ebool) {
        require(lessons[lessonId].exists, "Lesson not found");
        return encryptedPresence[lessonId][msg.sender];
    }

    // 原 sessionAggregate
    function lessonTally(bytes32 lessonId) external view returns (euint64) {
        require(lessons[lessonId].exists, "Lesson not found");
        return encryptedPresenceCount[lessonId];
    }
}


