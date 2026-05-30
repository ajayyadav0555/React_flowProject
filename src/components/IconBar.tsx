import { FaEdit, FaTrash } from 'react-icons/fa';

const IconBar = ({ id, data }: any) => {
  if (!data?.onEdit || !data?.onDelete) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 4,
        right: 4,
        display: 'flex',
        gap: 6,
      }}
    >
      <FaEdit
        size={14}
        style={{ cursor: 'pointer', color: 'skyblue' }}
        onClick={() => data.onEdit(id)}
      />
      <FaTrash
        size={14}
        style={{ cursor: 'pointer', color: 'red' }}
        onClick={() => data.onDelete(id)}
      />
    </div>
  );
};

export default IconBar;
