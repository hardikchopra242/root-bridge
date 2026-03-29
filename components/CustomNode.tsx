import { memo, useState } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { User, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { clsx } from 'clsx';
import { differenceInYears, parseISO } from 'date-fns';
import { Tooltip } from '@/components/Tooltip';

export type PersonNodeData = {
  name: string;
  aka?: string;
  gender?: 'male' | 'female' | 'other' | '';
  dob?: string;
  isAlive?: boolean;
  dod?: string;
  contact: string;
  bio: string;
  photoUrl?: string;
  isCollapsed?: boolean;
  showAllDetails?: boolean;
  onAddRelative?: (nodeId: string, type: 'parent' | 'child' | 'spouse') => void;
  onEdit?: (nodeId: string) => void;
  onToggleCollapse?: (nodeId: string) => void;
};

export type PersonNode = Node<PersonNodeData, 'person'>;

const genderColors = {
  male: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border-blue-200 dark:border-blue-500/20',
  female: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400 border-rose-200 dark:border-rose-500/20',
  other: 'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400 border-purple-200 dark:border-purple-500/20',
  '': 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-white/60 border-gray-200 dark:border-white/10'
};

function CustomNode({ id, data, selected }: NodeProps<PersonNode>) {
  const [localShowDetails, setLocalShowDetails] = useState(false);
  const isShowingDetails = data.showAllDetails || localShowDetails;

  let age: number | null = null;
  if (data.dob) {
    try {
      const dobDate = parseISO(data.dob);
      if (data.isAlive === false && data.dod) {
        const dodDate = parseISO(data.dod);
        age = differenceInYears(dodDate, dobDate);
      } else if (data.isAlive !== false) {
        age = differenceInYears(new Date(), dobDate);
      }
    } catch (e) {
      // Ignore invalid dates
    }
  }

  const genderColor = data.gender ? genderColors[data.gender] : genderColors[''];

  return (
    <div
      className={clsx(
        "relative group min-w-[200px] border rounded-2xl p-4 shadow-sm dark:shadow-xl transition-all duration-200 backdrop-blur-md bg-opacity-90 dark:bg-opacity-80 cursor-pointer",
        data.isAlive === false ? "bg-stone-50 dark:bg-[#141414] border-stone-300 dark:border-white/20" : "bg-white dark:bg-[#1a1a1a] border-gray-200 dark:border-white/10",
        selected ? "border-blue-500 dark:border-white/50 ring-2 ring-blue-200 dark:ring-white/20" : (data.isAlive === false ? "hover:border-stone-400 dark:hover:border-white/30" : "hover:border-gray-300 dark:hover:border-white/30"),
        id === 'root' && "ring-4 ring-amber-400/50 dark:ring-amber-500/30 border-amber-400 dark:border-amber-500/50"
      )}
      onClick={() => data.onEdit?.(id)}
    >
        <Handle type="target" position={Position.Top} id="top" className="w-3 h-3 bg-gray-300 dark:bg-white/20 border-2 border-white dark:border-[#1a1a1a] rounded-full" />
      <Handle type="target" position={Position.Left} id="left" className="w-3 h-3 bg-gray-300 dark:bg-white/20 border-2 border-white dark:border-[#1a1a1a] rounded-full" />
      
      <div className="flex items-start gap-4">
        <div className={clsx(
          "w-12 h-12 rounded-full flex items-center justify-center overflow-hidden shrink-0 border",
          data.isAlive === false ? "bg-stone-200 dark:bg-white/5 border-stone-300 dark:border-white/20 grayscale" : "bg-gray-100 dark:bg-white/10 border-gray-200 dark:border-white/10"
        )}>
          {data.photoUrl ? (
            <img src={data.photoUrl} alt={data.name} className="w-full h-full object-cover" />
          ) : (
            <User className={clsx("w-6 h-6", data.isAlive === false ? "text-stone-500 dark:text-white/40" : "text-gray-400 dark:text-white/50")} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">{data.name || 'Unknown'}</h3>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            {data.gender && (
              <span className={clsx("text-[10px] px-1.5 py-0.5 rounded-md font-medium uppercase tracking-wider border", genderColor)}>
                {data.gender}
              </span>
            )}
            {age !== null && (
              <Tooltip content={data.isAlive === false ? `Age at death: ${age}` : `Current age: ${age}`}>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-white/60 font-medium border border-gray-200 dark:border-white/10">
                  {age} yrs
                </span>
              </Tooltip>
            )}
          </div>
        </div>
      </div>

      {/* Details Toggle Button - Subtle */}
      <button
        onClick={(e) => { e.stopPropagation(); setLocalShowDetails(!localShowDetails); }}
        className="w-full mt-3 py-1 text-[9px] font-semibold text-gray-400 dark:text-white/30 hover:text-blue-500 dark:hover:text-blue-400 transition-colors flex items-center justify-center gap-1 cursor-pointer group/btn"
      >
        <span className={clsx("transition-opacity", !isShowingDetails && "opacity-0 group-hover/btn:opacity-100")}>
          {isShowingDetails ? 'Hide' : 'Show'} Details
        </span>
      </button>

      {/* Details Section */}
      {isShowingDetails && (
        <div className="mt-2 pt-2 border-t border-gray-100 dark:border-white/10 space-y-1.5">
          {data.aka && (
            <p className="text-[10px] text-gray-500 dark:text-white/50 font-medium">
              <span className="text-gray-400 dark:text-white/40 mr-1 italic">AKA:</span> {data.aka}
            </p>
          )}
          {data.dob && (
            <p className="text-[10px] text-gray-500 dark:text-white/50 font-medium">
              <span className="text-gray-400 dark:text-white/40 mr-1">DOB:</span> {data.dob}
            </p>
          )}
          {data.isAlive === false && data.dod && (
            <p className="text-[10px] text-gray-500 dark:text-white/50 font-medium">
              <span className="text-gray-400 dark:text-white/40 mr-1">DOD:</span> {data.dod}
            </p>
          )}
          {data.contact && (
            <p className="text-[10px] text-gray-600 dark:text-white/60 truncate">
              <span className="text-gray-400 dark:text-white/40 mr-1">Contact:</span> {data.contact}
            </p>
          )}
          {data.bio && (
            <p className="text-[10px] text-gray-600 dark:text-white/60 line-clamp-3">
              {data.bio}
            </p>
          )}
          {(!data.dob && !data.dod && !data.contact && !data.bio) && (
            <p className="text-[10px] text-gray-400 dark:text-white/40 italic text-center py-1">No details added.</p>
          )}
        </div>
      )}

      {/* Collapse/Expand Button */}
      <Tooltip content={data.isCollapsed ? "Expand branch" : "Collapse branch"} side="right">
        <button
          onClick={(e) => { e.stopPropagation(); data.onToggleCollapse?.(id); }}
          className={clsx(
            "absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 border rounded-full flex items-center justify-center transition-colors z-50 shadow-sm dark:shadow-none cursor-pointer",
            data.isCollapsed
              ? "bg-blue-100 border-blue-300 text-blue-600 dark:bg-blue-900/40 dark:border-blue-500/30 dark:text-blue-400"
              : "bg-gray-100 dark:bg-[#222] border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10"
          )}
        >
          {data.isCollapsed ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
        </button>
      </Tooltip>

      {/* Add Relative Buttons - Visible on Hover or Selected */}
      <div className={clsx(
        "absolute -bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white dark:bg-[#222] border border-gray-200 dark:border-white/10 p-1 rounded-xl shadow-md dark:shadow-2xl transition-all duration-200 z-50",
        selected || "opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto"
      )}>
        {/* Transparent bridge to prevent buttons from disappearing on hover */}
        <div className="absolute -top-4 left-0 right-0 h-4 bg-transparent" />
        
        <Tooltip content="Add Parent" side="bottom">
          <button
            onClick={(e) => { e.stopPropagation(); data.onAddRelative?.(id, 'parent'); }}
            className="px-2 py-1 text-[10px] font-medium text-gray-600 dark:text-white/70 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Parent
          </button>
        </Tooltip>
        <Tooltip content="Add Spouse" side="bottom">
          <button
            onClick={(e) => { e.stopPropagation(); data.onAddRelative?.(id, 'spouse'); }}
            className="px-2 py-1 text-[10px] font-medium text-gray-600 dark:text-white/70 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Spouse
          </button>
        </Tooltip>
        <Tooltip content="Add Child" side="bottom">
          <button
            onClick={(e) => { e.stopPropagation(); data.onAddRelative?.(id, 'child'); }}
            className="px-2 py-1 text-[10px] font-medium text-gray-600 dark:text-white/70 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Child
          </button>
        </Tooltip>
      </div>

      <Handle type="source" position={Position.Bottom} id="bottom" className="w-3 h-3 bg-gray-300 dark:bg-white/20 border-2 border-white dark:border-[#1a1a1a] rounded-full" />
      <Handle type="source" position={Position.Right} id="right" className="w-3 h-3 bg-gray-300 dark:bg-white/20 border-2 border-white dark:border-[#1a1a1a] rounded-full" />
    </div>
  );
}

export default memo(CustomNode);
