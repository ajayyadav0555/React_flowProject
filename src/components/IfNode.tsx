import { Handle, Position, type NodeProps } from "reactflow";
import IconBar from "./IconBar";

type IfNodeData = {
  label: string;
  condition: string;
  result?: boolean; 
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};


const IfNode = ({ id, data }: NodeProps<IfNodeData>) => {
  return (
    <div
      style={{
        padding: 10,
        border: '1px solid #333',
        background: '#fff',
        minWidth: 160,
      }}
    >
      <Handle type="target" position={Position.Top} />

      <strong style={{ color: 'black' }}>{data.label}</strong>

      <div style={{ fontSize: 12, marginTop: 4, color: 'black' }}>
        IF: <code>{data.condition || 'not set'}</code>
      </div>

      {/* ✅ ADD RESULT UI HERE */}
      {data.result !== undefined && (
        <div
          style={{
            marginTop: 6,
            fontSize: 12,
            fontWeight: 'bold',
            color: data.result ? 'green' : 'red',
          }}
        >
          Result: {data.result ? 'TRUE' : 'FALSE'}
        </div>
      )}

      {/* icons */}
      <IconBar id={id} data={data} />

      {/* TRUE */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        style={{ left: '30%', background: 'green' }}
      />

      {/* FALSE */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        style={{ left: '70%', background: 'red' }}
      />
    </div>
  );
};

export default IfNode