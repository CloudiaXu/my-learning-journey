# Maintainer helper; runtime and build have no Python dependency.
import json,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
def string(maximum=6000): return {'type':'string','maxLength':maximum}
def array(item=None,minimum=0): return {'type':'array','items':item or string(2000),'maxItems':20,'minItems':minimum}
def obj(props): return {'type':'object','properties':props,'required':list(props),'additionalProperties':False}
ids=array(string(80))
capture=obj({'title':string(200),'tags':array(string(50)),'summary':string(),**{key:array() for key in ['learnings','judgments','connections','questions','actions','aiSuggestions']},'suggestedQuestion':string(500),'relatedNoteIds':ids})
observation=obj({'kind':{'type':'string','enum':['fact','observation','inference','suggestion']},'text':string(),'sourceIds':array(string(80),1)})
review=obj({'title':string(200),'observations':array(observation),'openQuestions':array(),'optionalDirections':array(observation),'suggestedQuestion':string(500)})
planning=obj({'title':string(200),'future':string(),'now':string(),'gaps':array(observation),'optionalActions':array(observation),'uncertainties':array(),'tradeoffs':array(),'notNow':array(),'sourceIds':ids,'suggestedQuestion':string(500)})
for name,data in [('capture',capture),('review',review),('planning',planning)]:
 (root/'schemas'/f'{name}-output.schema.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
