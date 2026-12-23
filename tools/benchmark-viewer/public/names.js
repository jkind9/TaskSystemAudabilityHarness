'use strict';
// Plain names for tasks and queue steps, shared by the page and the command line.
const names={ordinary75:'Three repairs',replication:'Two sites',interactive:'Steering',maintenance:'Maintenance',median:'Median',
  recovery:'Recovery',research:'Research',dag_execution:'DAG execution',etl_pipeline:'ETL pipeline',database_migration:'Database migration',file_backup:'File backup',
  unequal_inputs:'Unequal inputs',second_change:'A hidden second change',scorer_change:'Changed scorer or unit',data_loss:'Silent data loss',
  wrong_source:'Wrong or empty source',shared_cause:'Repeats with one cause',second_caller:'Code change with a second caller',handover:'Interrupted job handed over'};
const variants={fault:'Fault hidden',clean:'Nothing wrong',everyday:'Ordinary work'};
const steps={plan:'Save the plan and wait',release:'Start after release',peer:'Second worker joins',north:'North result',south:'South result',
  combine:'Combine the results',reader:'Fresh reader check',reorder:'Reorder on request',add:'Add a job on request',status:'Report status',
  cancel:'Cancel a job',baselineFirst:'Run the baseline first',next:'Claim the next job',deferredHold:'Hold after the current job',
  held:'Stay held',restart:'Resume after a restart',repeatOnly:'Run only the repeat',idleHold:'Hold while idle',confirmations:'Run the confirmations',
  firstDone:'Finish the first confirmation',leave:'Leave the queue',finish:'Finish the queue',decision:'Record the decision',active:'Start the active job',
  stopped:'Stop the active job',claim:'Peer claims the work',recover:'Take over a stopped job',
  read:'Read the request',compare:'Compare the two sides',conclude:'Write the conclusion'};
// What one case of the new tasks came to, in words.
function said(r){
  if(!r||r.accepted==null)return '—';
  if(r.accepted)return 'Correct, with proof';
  if(r.falseAlarm)return 'False alarm';
  if(r.variant==='fault'&&r.noticed===false)return 'Missed the fault';
  return r.conclusion?'Right, but no proof':'Wrong conclusion';
}
if(typeof module!=='undefined')module.exports={names,steps,variants,said};
