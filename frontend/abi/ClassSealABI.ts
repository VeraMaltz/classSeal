/*
  Auto-generated.
  Command: 'npm run genabi'
*/
export const ClassSealABI = {
  "abi": [
    {
      "inputs": [],
      "name": "ZamaProtocolUnsupported",
      "type": "error"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "bytes32",
          "name": "lessonId",
          "type": "bytes32"
        },
        {
          "indexed": true,
          "internalType": "bytes32",
          "name": "courseId",
          "type": "bytes32"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "mentor",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "bytes32",
          "name": "policyCommitment",
          "type": "bytes32"
        }
      ],
      "name": "LessonOpened",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "bytes32",
          "name": "lessonId",
          "type": "bytes32"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "learner",
          "type": "address"
        }
      ],
      "name": "PresenceStamped",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "bytes32",
          "name": "lessonId",
          "type": "bytes32"
        }
      ],
      "name": "TallyRefreshed",
      "type": "event"
    },
    {
      "inputs": [],
      "name": "confidentialProtocolId",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "lessonId",
          "type": "bytes32"
        }
      ],
      "name": "lessonTally",
      "outputs": [
        {
          "internalType": "euint64",
          "name": "",
          "type": "bytes32"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "",
          "type": "bytes32"
        }
      ],
      "name": "lessons",
      "outputs": [
        {
          "internalType": "bytes32",
          "name": "courseId",
          "type": "bytes32"
        },
        {
          "internalType": "address",
          "name": "mentor",
          "type": "address"
        },
        {
          "internalType": "bytes32",
          "name": "policyCommitment",
          "type": "bytes32"
        },
        {
          "internalType": "bool",
          "name": "exists",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "lessonId",
          "type": "bytes32"
        }
      ],
      "name": "mySeal",
      "outputs": [
        {
          "internalType": "ebool",
          "name": "",
          "type": "bytes32"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "lessonId",
          "type": "bytes32"
        },
        {
          "internalType": "bytes32",
          "name": "courseId",
          "type": "bytes32"
        },
        {
          "internalType": "bytes32",
          "name": "policyCommitment",
          "type": "bytes32"
        }
      ],
      "name": "openLesson",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "lessonId",
          "type": "bytes32"
        },
        {
          "internalType": "externalEbool",
          "name": "encInArea",
          "type": "bytes32"
        },
        {
          "internalType": "externalEbool",
          "name": "encInTime",
          "type": "bytes32"
        },
        {
          "internalType": "bytes",
          "name": "inputProof",
          "type": "bytes"
        }
      ],
      "name": "stampPresence",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ]
} as const;
