import { useCallback, useState } from 'react'

import './App.css'
import ReactFlow, { addEdge, Background, Controls, Handle, Position, useEdgesState, useNodesState } from 'reactflow'
import { FaEdit, FaTrash } from 'react-icons/fa'

import type { Node, NodeProps } from 'reactflow';
import IfNode from './components/IfNode';

type IfNodeData = {
  label: string;
  condition: string;
  result?: boolean;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};



type CustomNodeData = {
  label: string;
  result?: string;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};


const CustomNode = ({ id, data }: NodeProps<CustomNodeData>) => {
  return (
    <div style={{
      padding: 10,
      minWidth: 120,
      border: '1px solid #333',
      borderRadius: 6,
      background: '#fff',
      position: 'relative',
    }}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: '#555' }}
      />
      <strong style={{ color: "black" }}>{data.label}</strong>
      {data.result && (
        <div style={{ fontSize: 12, marginTop: 4, color: 'green' }}>
          Result: {data.result}
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          top: 4,
          right: 4,
          display: 'flex',
          gap: 6,
        }}
      >
        <FaEdit size={14} style={{ cursor: "pointer", color: "skyblue" }} onClick={() => data.onEdit(id)} />
        <FaTrash
          size={14}
          style={{ cursor: 'pointer', color: 'red' }}
          onClick={() => data.onDelete(id)}
        />
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: '#555' }}
      />
    </div>
  )
}


const nodeTypes = {
  custom: CustomNode,
  if: IfNode,
}


const initialNodes: Node[] = [
  {
    id: '1',
    type: 'if',
    position: { x: 250, y: 5 },
    data: {
      label: 'If',
      condition: 'amount > 1000',
      result: true,
      onEdit: () => {},
      onDelete: () => {},
    },
  },
];




const App = () => {
  const [amount, setAmount] = useState<number | null>(null);


  const context = {
    amount,
    user: { isPremium: true },
  };


  const [nodes, setNodes, onNodesChange] =
    useNodesState<Node[]>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);


  const onConnect = useCallback((params: any) => {
    setEdges((eds) => addEdge(params, eds))
  }, [])


  const addNode = (type: "custom" | "if") => {
    const id = `${Date.now()}`;

    // 🔹 Prompt based on node type
    if (type === "custom") {
      const label = prompt("Enter node label");
      if (!label) return;

      setNodes((nds) => [
        ...nds,
        {
          id,
          type: "custom",
          position: {
            x: Math.random() * 400,
            y: Math.random() * 400,
          },
          data: {
            label,
            onDelete: deleteNode,
            onEdit: editNode,
          },
        },
      ]);
    }

    if (type === "if") {
      const condition = prompt(
        "Enter condition (example: amount > 1000)"
      );
      if (!condition) return;

      setNodes((nds):any => [
        ...nds,
        {
          id,
          type: "if",
          position: {
            x: Math.random() * 400,
            y: Math.random() * 400,
          },
          data: {
            label: "IF",
            condition,
            onDelete: deleteNode,
            onEdit: editNode,
          },
        },
      ]);
    }
  };



  const deleteNode = (id: string) => {
    setNodes(nodes => nodes.filter(node => node.id !== id))
    setEdges(edges => edges.filter(edge => edge.source !== id && edge.target !== id))
  }




  const editNode = (id: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id !== id) return node;

        if (node.type === 'if') {
          const condition = prompt(
            'Enter condition (example: amount > 1000)',
            node.data?.condition
          );

          if (!condition) return node;

          return {
            ...node,
            data: {
              ...node.data,
              condition,
              onEdit: editNode,
              onDelete: deleteNode,
            },
          };
        }

        const label = prompt('Enter label', node.data.label);
        if (!label) return node;

        return {
          ...node,
          data: {
            ...node.data,
            label,
            onEdit: editNode,
            onDelete: deleteNode,
          },
        };
      })
    );
  };

  const nodesWithHandlers = nodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      onDelete: deleteNode,
      onEdit: editNode,
    },
  }));


  const evaluateCondition = (condition: string, context: any) => {
    try {
      return Function(
        'context',
        `with(context){ return ${condition}; }`
      )(context);
    } catch {
      return false;
    }
  };

  const getStartNode = () => {
    return nodes.find(
      (n) => !edges.some((e) => e.target === n.id)
    );
  };



 const executeFlow =  async () => {
  let currentNode = getStartNode();
  if (!currentNode) return;

  // reset results
  setNodes((nds) =>
    nds.map((n) => ({
      ...n,
      data: { ...n.data, result: undefined },
    }))
  );

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  let visited = new Set<string>();

  while (currentNode && currentNode.id && !visited.has(currentNode.id)) {
    visited.add(currentNode.id);

    // CUSTOM NODE
    if (currentNode.type === 'custom') {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === currentNode!.id
            ? { ...n, data: { ...n.data, result: 'executed' } }
            : n
        )
      );

      const edge = edges.find((e) => e.source === currentNode!.id);
      if (!edge) break;

      currentNode = nodeMap.get(edge.target);
    }

    // IF NODE
    else if (currentNode.type === 'if') {
      const result = evaluateCondition(
        currentNode.data.condition,
        context
      );

      setNodes((nds) =>
        nds.map((n) =>
          n.id === currentNode!.id
            ? { ...n, data: { ...n.data, result } }
            : n
        )
      );

      const edge = edges.find(
        (e) =>
          e.source === currentNode!.id &&
          e.sourceHandle === (result ? 'true' : 'false')
      );

      if (!edge) break;
      currentNode = nodeMap.get(edge.target);
    }

    await new Promise((r) => setTimeout(r, 400));
  }
};




  return (
    <div style={{
      width: '100vw', height: '100vh'
    }}>
      <button
        onClick={() => addNode("custom")}
        style={{
          position: 'absolute',
          top: 10,
          left: 10,
          zIndex: 10,
        }}
      >
        ➕ Add Node
      </button>

      <button
        onClick={() => addNode("if")}
        style={{
          position: 'absolute',
          top: 90,
          left: 10,
          zIndex: 10,
        }}
      >
        🔀 Add IF Node
      </button>


      <button
        onClick={executeFlow}
        style={{
          position: 'absolute',
          top: 50,
          left: 10,
          zIndex: 10,
          background: '#22c55e',
          color: 'white',
          padding: '6px 12px',
          borderRadius: 4,
          border: 'none',
        }}
      >
        ▶ Run Flow
      </button>

      <div
        style={{
          position: 'absolute',
          top: 140,
          left: 10,
          zIndex: 10,
          background: '#fff',
          padding: 10,
          borderRadius: 6,
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        }}
      >
        <label
          style={{
            display: 'block',
            fontSize: 12,
            marginBottom: 4,
            color: '#333',
          }}
        >
          Amount
        </label>

        <input
          type="number"
          value={amount?? 0}
          onChange={(e) => setAmount(Number(e.target.value))}
          style={{
            width: 120,
            padding: '6px 8px',
            border: '1px solid #ccc',
            borderRadius: 4,
          }}
        />
      </div>



      <ReactFlow nodes={nodesWithHandlers}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background />
        <Controls style={{
          paddingBottom: 20
        }} />
      </ReactFlow>

    </div>
  )
}


export default App
