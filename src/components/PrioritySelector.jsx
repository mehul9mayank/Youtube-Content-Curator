import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { supabase } from '../supabaseClient';
import toast from "react-hot-toast";

const defaultItems = ['Tech', 'AI', 'Coding', 'Crypto', 'Trading'];

export default function PrioritySelector({ userEmail }) {
  const [items, setItems] = useState(defaultItems);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        setLoading(true);
        // First, try to get existing preferences
        const { data, error: fetchError } = await supabase
          .from('preferences')
          .select('priority_list')
          .eq('user_email', userEmail);

        if (fetchError) {
          console.error('Error fetching preferences:', fetchError);
          setError(fetchError.message);
          toast.error("Failed to load preferences");
          return;
        }

        // If no preferences exist or they're invalid, create/update with default preferences
        if (!data || data.length === 0 || !Array.isArray(data[0]?.priority_list)) {
          console.log('Setting up default preferences');
          const { error: upsertError } = await supabase
            .from('preferences')
            .upsert(
              {
                user_email: userEmail,
                priority_list: defaultItems
              },
              {
                onConflict: 'user_email'
              }
            );

          if (upsertError) {
            console.error('Error setting default preferences:', upsertError);
            setError(upsertError.message);
            toast.error("Failed to set default preferences");
          } else {
            setItems(defaultItems);
            toast.success("Default preferences set!");
          }
        } else {
          // Use existing preferences
          console.log('Using saved preferences:', data[0].priority_list);
          setItems(data[0].priority_list);
          toast.success("Preferences loaded!");
        }
      } catch (err) {
        console.error('Unexpected error:', err);
        setError(err.message);
        toast.error("An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    };

    if (userEmail) {
      fetchPreferences();
    } else {
      setItems(defaultItems);
      setLoading(false);
    }
  }, [userEmail]);

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    try {
      const reordered = Array.from(items);
      const [moved] = reordered.splice(result.source.index, 1);
      reordered.splice(result.destination.index, 0, moved);

      // Update state immediately for responsive UI
      setItems(reordered);

      // Then save to database
      const { error: saveError } = await supabase
        .from('preferences')
        .upsert(
          {
            user_email: userEmail,
            priority_list: reordered,
          },
          {
            onConflict: 'user_email'
          }
        );

      if (saveError) {
        console.error('Error saving preferences:', saveError);
        setError(saveError.message);
        toast.error("Failed to save preferences");
        // Revert to previous state if save failed
        setItems(items);
      } else {
        toast.success("Preferences saved!");
      }
    } catch (err) {
      console.error('Unexpected error while saving:', err);
      setError(err.message);
      toast.error("An unexpected error occurred");
      // Revert to previous state if operation failed
      setItems(items);
    }
  };

  if (loading) {
    return (
      <div className="p-4 max-w-md mx-auto bg-white shadow rounded-2xl flex flex-col items-center justify-center space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-indigo-500 border-opacity-50"></div>
        <h2 className="text-lg text-gray-700 font-medium">Loading your preferences...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 max-w-md mx-auto bg-white shadow rounded-2xl">
        <h2 className="text-xl font-bold mb-4 text-red-500">Error: {error}</h2>
        <div className="text-gray-600">Using default priorities:</div>
        <ul className="mt-4 space-y-2">
          {defaultItems.map((item, index) => (
            <li key={index} className="p-3 bg-gray-100 rounded-lg shadow">
              {item}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-md mx-auto bg-white shadow rounded-2xl">
      <h2 className="text-xl font-bold mb-4">Set Your Content Priorities</h2>
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="priorityList">
          {(provided) => (
            <ul
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-2"
            >
              {items.map((item, index) => (
                <Draggable key={item} draggableId={item} index={index}>
                  {(provided, snapshot) => (
                    <li
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className="bg-white rounded-2xl p-4 shadow-md border border-gray-200 hover:shadow-lg transition-all duration-200 ease-in-out cursor-move"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">📌</span>
                        <span className="text-gray-800 font-semibold text-lg">{item}</span>
                      </div>
                    </li>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </ul>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}