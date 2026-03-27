using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.Models;

namespace MyFullStackApp.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SampleController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SampleController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/Sample
        [HttpGet]
        public async Task<ActionResult<IEnumerable<SampleEntity>>> GetSampleEntities()
        {
            return await _context.SampleEntities.ToListAsync();
        }

        // GET: api/Sample/5
        [HttpGet("{id}")]
        public async Task<ActionResult<SampleEntity>> GetSampleEntity(int id)
        {
            var sampleEntity = await _context.SampleEntities.FindAsync(id);

            if (sampleEntity == null)
            {
                return NotFound();
            }

            return sampleEntity;
        }

        // POST: api/Sample
        [HttpPost]
        public async Task<ActionResult<SampleEntity>> PostSampleEntity(SampleEntity sampleEntity)
        {
            _context.SampleEntities.Add(sampleEntity);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetSampleEntity), new { id = sampleEntity.Id }, sampleEntity);
        }

        // PUT: api/Sample/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutSampleEntity(int id, SampleEntity sampleEntity)
        {
            if (id != sampleEntity.Id)
            {
                return BadRequest();
            }

            _context.Entry(sampleEntity).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!SampleEntityExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // DELETE: api/Sample/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSampleEntity(int id)
        {
            var sampleEntity = await _context.SampleEntities.FindAsync(id);
            if (sampleEntity == null)
            {
                return NotFound();
            }

            _context.SampleEntities.Remove(sampleEntity);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool SampleEntityExists(int id)
        {
            return _context.SampleEntities.Any(e => e.Id == id);
        }
    }
}
